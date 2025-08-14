from flask import (
    Flask,
    request,
    jsonify,
    send_from_directory,
    Response,
    render_template,
    redirect,
)
from datetime import datetime, timedelta
import os
import time
import json
import re
import csv
import io
import hashlib
import base64
import requests
import random
import sendgrid
import signal
import sys
import logging
from urllib.parse import urlparse
from functools import wraps
from flask_mail import Mail, Message
from flask_cors import CORS
from celery import Celery
from dotenv import load_dotenv
from weasyprint import HTML, CSS
from sqlalchemy import text, select  # keep select for version-agnostic paginate
from werkzeug.security import check_password_hash, generate_password_hash
from email_validator import validate_email, EmailNotValidError

# Import extensions
from extensions import db, migrate

# Security imports
from flask_talisman import Talisman
from flask_limiter import Limiter
from flask_limiter.util import get_remote_address
import bleach

# --- Load environment variables ---
load_dotenv()

# --- Configure logging ---
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# Security logger
security_logger = logging.getLogger("security")
if not os.path.exists("logs"):
    os.makedirs("logs")
security_handler = logging.FileHandler("logs/security.log")
security_handler.setFormatter(
    logging.Formatter("%(asctime)s - %(levelname)s - %(message)s")
)
security_logger.addHandler(security_handler)

# --- Flask App Setup ---
app = Flask(__name__, static_folder="static", static_url_path="/static")

# --- Security Configuration ---
# Configure Talisman based on environment
if os.getenv("FLASK_ENV") == "development":
    # Development mode - less strict, allow Chart.js CDN
    Talisman(
        app,
        force_https=False,
        strict_transport_security=False,
        content_security_policy={
            "default-src": "'self'",
            "script-src": [
                "'self'",
                "'unsafe-inline'",
                "'unsafe-eval'",
                "http://localhost:*",
                "https://cdn.jsdelivr.net",
            ],
            "style-src": ["'self'", "'unsafe-inline'"],
            "img-src": ["'self'", "data:", "https:", "http://localhost:*"],
            "connect-src": ["'self'", "http://localhost:*"],
        },
    )
else:
    # Production mode - allow inline styles/scripts and jsdelivr (for Chart.js)
    Talisman(
        app,
        force_https=True,
        content_security_policy={
            "default-src": "'self'",
            "script-src": ["'self'", "'unsafe-inline'", "https://cdn.jsdelivr.net"],
            "style-src": ["'self'", "'unsafe-inline'"],
            "img-src": ["'self'", "data:", "https:"],
            "connect-src": ["'self'"],
        },
    )

# Rate limiting
limiter = Limiter(
    app=app,
    key_func=get_remote_address,
    default_limits=["100 per hour"],
    storage_uri="memory://",
)

# --- App Configuration ---
app.config["SQLALCHEMY_DATABASE_URI"] = os.environ.get(
    "DATABASE_URL", "sqlite:///scheduled_emails.db"
)
app.config["SQLALCHEMY_TRACK_MODIFICATIONS"] = False
app.config["MAIL_SERVER"] = "smtp.sendgrid.net"
app.config["MAIL_PORT"] = 587
app.config["MAIL_USE_TLS"] = True
app.config["MAIL_USERNAME"] = "apikey"
app.config["MAIL_PASSWORD"] = os.environ.get("MAIL_PASSWORD")
app.config["MAIL_DEFAULT_SENDER"] = ("The TradeIT Team", "support@tradeitsolutions.com")

# Security configurations
app.config["SECRET_KEY"] = os.getenv("SECRET_KEY", "dev-key-change-in-production")
app.config["SESSION_COOKIE_SECURE"] = os.getenv("FLASK_ENV") != "development"
app.config["SESSION_COOKIE_HTTPONLY"] = True
app.config["SESSION_COOKIE_SAMESITE"] = "Lax"
app.config["PERMANENT_SESSION_LIFETIME"] = timedelta(hours=24)
app.config["MAX_CONTENT_LENGTH"] = 16 * 1024 * 1024  # 16MB max request size


# Configure CORS based on environment
def setup_cors():
    if os.getenv("FLASK_ENV") == "production":
        allowed_origins = os.getenv("ALLOWED_ORIGINS", "").split(",")
        allowed_origins = [
            origin.strip() for origin in allowed_origins if origin.strip()
        ]
        CORS(
            app,
            resources={
                r"/*": {
                    "origins": allowed_origins,
                    "methods": ["GET", "POST", "OPTIONS"],
                    "allow_headers": ["Content-Type", "Authorization"],
                    "credentials": True,
                    "expose_headers": ["Content-Range", "X-Content-Range"],
                }
            },
        )
    else:
        # Development CORS setup
        CORS(
            app,
            resources={
                r"/*": {
                    "origins": [
                        "http://localhost:3000",
                        "http://localhost:3001",
                        "http://localhost:5050",
                    ],
                    "methods": ["GET", "POST", "OPTIONS"],
                    "allow_headers": ["Content-Type"],
                }
            },
        )


setup_cors()

# --- Flask Extensions ---
mail = Mail(app)
db.init_app(app)
migrate.init_app(app, db)

# --- Admin Authentication ---
ADMIN_USERNAME = os.getenv("ADMIN_USERNAME", "admin")
# Use hashed password from environment or hash the default
ADMIN_PASSWORD_HASH = os.getenv(
    "ADMIN_PASSWORD_HASH", generate_password_hash("supersecure123")
)


# --- Input Validation Functions ---
def validate_input(text, max_length=500, field_name="input"):
    """Validate and clean user input"""
    if not text:
        return ""
    text = str(text)
    cleaned = bleach.clean(text, strip=True, tags=[], attributes={})
    cleaned = cleaned[:max_length]
    suspicious_patterns = [
        ";--",
        "DROP TABLE",
        "DELETE FROM",
        "INSERT INTO",
        "UNION SELECT",
    ]
    for pattern in suspicious_patterns:
        if pattern in cleaned.upper():
            security_logger.warning(
                f"Suspicious pattern detected in {field_name}: {pattern}"
            )
            return ""
    return cleaned


def sanitize_form_data(data):
    """Sanitize all form data"""
    sanitized = {}
    field_lengths = {
        "name": 255,
        "email": 255,
        "phone": 50,
        "age": 10,
        "address": 500,
        "social_media": 255,
        "job_status": 50,
        "occupation": 255,
        "annual_income": 50,
        "marital_status": 50,
        "children": 10,
        "risk_management": 100,
    }
    for field, max_length in field_lengths.items():
        sanitized[field] = validate_input(data.get(field, ""), max_length, field)
    for i in range(1, 21):
        field = f"q{i}"
        sanitized[field] = validate_input(data.get(field, ""), 500, field)
    return sanitized


# --- Celery Setup ---
def make_celery(app):
    celery_broker = os.environ.get("CELERY_BROKER_URL", "redis://redis:6379/0")
    celery_backend = os.environ.get("CELERY_RESULT_BACKEND", "redis://redis:6379/0")
    celery = Celery(app.import_name, backend=celery_backend, broker=celery_broker)
    celery.conf.update(app.config)
    return celery


# Only create celery if we have Redis URLs
try:
    celery = make_celery(app)
    CELERY_ENABLED = True
    logger.info("✅ Celery initialized successfully")
except Exception as e:
    logger.warning(f"⚠️ Celery initialization failed: {e}")
    CELERY_ENABLED = False

# --- Paths ---
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
PDF_FOLDER = os.path.join(BASE_DIR, "personalized_pdfs")
TEMPLATE_FOLDER = os.path.join(BASE_DIR, "templates")
PUBLIC_FOLDER = os.path.join(BASE_DIR, "public")
RESPONSE_FILE = os.path.join(BASE_DIR, "response_logic.json")

# Create necessary directories
os.makedirs(PDF_FOLDER, exist_ok=True)
os.makedirs(TEMPLATE_FOLDER, exist_ok=True)
os.makedirs(PUBLIC_FOLDER, exist_ok=True)
os.makedirs("logs", exist_ok=True)

# --- Load response logic JSON ---
try:
    with open(RESPONSE_FILE) as f:
        RESPONSE_LOGIC = json.load(f)
    logger.info(
        f"✅ Successfully loaded response_logic.json with {len(RESPONSE_LOGIC)} question keys"
    )
except FileNotFoundError:
    logger.warning(
        f"⚠️ response_logic.json not found at {RESPONSE_FILE}. Creating an empty one."
    )
    RESPONSE_LOGIC = {}
    with open(RESPONSE_FILE, "w") as f:
        json.dump({}, f)
except json.JSONDecodeError:
    logger.error("⚠️ response_logic.json has invalid format. Using empty dict instead.")
    RESPONSE_LOGIC = {}


# --- Models ---
class ScheduledEmail(db.Model):
    __tablename__ = "scheduled_email"
    __table_args__ = {"extend_existing": False}
    id = db.Column(db.Integer, primary_key=True)
    email = db.Column(db.String(120), nullable=False)
    name = db.Column(db.String(120), nullable=False)
    pdf_filename = db.Column(db.String(200), nullable=False)
    scheduled_time = db.Column(db.String(50), nullable=False)
    sent = db.Column(db.Boolean, default=False)


class FormSubmission(db.Model):
    __tablename__ = "form_submission"
    __table_args__ = {"extend_existing": False}
    id = db.Column(db.Integer, primary_key=True)
    timestamp = db.Column(db.DateTime, default=datetime.utcnow)
    # All fields as VARCHAR for compatibility
    name = db.Column(db.String(255))
    email = db.Column(db.String(255))
    phone = db.Column(db.String(50))
    age = db.Column(db.String(10))
    address = db.Column(db.String(500))
    social_media = db.Column(db.String(255))
    job_status = db.Column(db.String(50))
    occupation = db.Column(db.String(255))
    annual_income = db.Column(db.String(50))
    marital_status = db.Column(db.String(50))
    children = db.Column(db.String(10))
    risk_management = db.Column(db.String(100))
    # All 20 quiz answers
    q1 = db.Column(db.String(500))
    q2 = db.Column(db.String(500))
    q3 = db.Column(db.String(500))
    q4 = db.Column(db.String(500))
    q5 = db.Column(db.String(500))
    q6 = db.Column(db.String(500))
    q7 = db.Column(db.String(500))
    q8 = db.Column(db.String(500))
    q9 = db.Column(db.String(500))
    q10 = db.Column(db.String(500))
    q11 = db.Column(db.String(500))
    q12 = db.Column(db.String(500))
    q13 = db.Column(db.String(500))
    q14 = db.Column(db.String(500))
    q15 = db.Column(db.String(500))
    q16 = db.Column(db.String(500))
    q17 = db.Column(db.String(500))
    q18 = db.Column(db.String(500))
    q19 = db.Column(db.String(500))
    q20 = db.Column(db.String(500))


# --- Database initialization function ---
def init_db():
    """Initialize database tables safely"""
    try:
        with app.app_context():
            db.drop_all()
            # If exists, drop all
            db.create_all()
            logger.info("✅ Database tables initialized successfully")
            return True
    except Exception as e:
        logger.error(f"❌ Database initialization failed: {e}")
        return False


# --- Authentication Helper Functions ---
def check_auth(username, password):
    """Check if username/password combination is valid"""
    is_valid = username == ADMIN_USERNAME and check_password_hash(
        ADMIN_PASSWORD_HASH, password
    )
    if not is_valid:
        security_logger.warning(
            f"Failed admin login attempt for username: {username} from IP: {request.remote_addr}"
        )
    return is_valid


def authenticate():
    """Send 401 response that enables basic auth"""
    return Response(
        "Unauthorized. Please provide valid credentials.",
        401,
        {"WWW-Authenticate": 'Basic realm="Login Required"'},
    )


def requires_auth(f):
    @wraps(f)
    def decorated(*args, **kwargs):
        auth = request.authorization
        if not auth or not check_auth(auth.username, auth.password):
            return authenticate()
        security_logger.info(f"Successful admin login from IP: {request.remote_addr}")
        return f(*args, **kwargs)

    return decorated


# --- Template Selection and Personalization ---
def select_template(preferred_instrument=None):
    templates = [
        os.path.join(TEMPLATE_FOLDER, "Forex_TradeIT_Template.html"),
        os.path.join(TEMPLATE_FOLDER, "root1.html"),
    ]
    for template in templates:
        if not os.path.exists(template):
            create_default_template(template)
    return random.choice(templates)


def create_default_template(template_path):
    """Create a default template if it doesn't exist"""
    template_name = os.path.basename(template_path)
    default_content = f"""
    <html>
    <head>
        <title>TradeIT Trading Plan</title>
        <style>
            body {{ font-family: Arial, sans-serif; margin: 20px; }}
            .header {{ background: #7B61FF; color: white; padding: 20px; text-align: center; }}
            .content {{ padding: 20px; }}
        </style>
    </head>
    <body>
        <div class="header">
            <h1>TradeIT Personalized Trading Plan</h1>
            <h2>{template_name}</h2>
        </div>
        <div class="content">
            <h3>Welcome {{NAME}}!</h3>
            <p><strong>Email:</strong> {{EMAIL}}</p>
            <p><strong>Trading Level:</strong> {{TRADING_LEVEL}}</p>
            <p><strong>Trading Style:</strong> {{TRADING_STYLE}}</p>
            <p><strong>Goals:</strong> {{TRADING_GOALS}}</p>
            
            <h3>Your Personalized Recommendations:</h3>
            <div>{{Q1_RESPONSE}}</div>
            <div>{{Q2_RESPONSE}}</div>
            <div>{{Q3_RESPONSE}}</div>
            
            <p><em>This is a default template. Please customize it for production use.</em></p>
        </div>
    </body>
    </html>
    """
    os.makedirs(os.path.dirname(template_path), exist_ok=True)
    with open(template_path, "w") as f:
        f.write(default_content)
    logger.info(f"✅ Created default template: {template_path}")


def normalize_answer(q_key, user_input, available_keys):
    """Normalize user input to improve matching with response_logic.json keys"""
    if not user_input:
        return ""
    cleaned = user_input.strip().replace(" - ", "–").replace("-", "–")
    exact_fixes = {
        "q6": {"1-2 hours": "1–2 hours"},
        "q13": {"1-2 (e.g., RSI, MACD)": "1–2 (e.g., RSI, MACD)"},
    }
    if q_key in exact_fixes and user_input in exact_fixes[q_key]:
        return exact_fixes[q_key][user_input]
    for option in available_keys:
        normalized_option = option.strip().replace(" - ", "–").replace("-", "–")
        if normalized_option.lower() == cleaned.lower():
            return option
    return cleaned


def get_broker_button(preferred_instrument):
    """Generate broker CTA based on preferred instrument"""
    button_style = (
        "background-color: #f0d9b5; color: #333333; padding: 8px 16px; "
        "border-radius: 5px; text-decoration: none; font-weight: bold; "
        "font-size: 13px; display: inline-block; border: 2px solid #f0d9b5; "
        "transition: all 0.3s ease; cursor: pointer;"
    )
    hover_style = """
    <style>
    .broker-button:hover {
        background-color: #e8c89f !important;
        border-color: #e8c89f !important;
        transform: translateY(-1px);
        box-shadow: 0 2px 8px rgba(240, 217, 181, 0.3);
    }
    </style>
    """
    if preferred_instrument and "Forex" in preferred_instrument:
        link_url = "https://my.liquidbrokers.com/auth/register?partner_code=4812295"
        button_text = "Sign Up for Forex Trading"
        broker_name = "LiquidBrokers"
    elif preferred_instrument and "Options" in preferred_instrument:
        link_url = "https://www.tradingview.com"
        button_text = "Sign Up for Options Trading"
        broker_name = "TradingView"
    else:
        link_url = "https://my.liquidbrokers.com/auth/register?partner_code=4812295"
        button_text = "Sign Up for Trading"
        broker_name = "LiquidBrokers"
    button_html = f"""
    {hover_style}
    <a href="{link_url}" 
       target="_blank" 
       rel="noopener noreferrer"
       class="broker-button"
       style="{button_style}"
       title="Open {broker_name} in new tab">
        {button_text}
    </a>
    """
    return button_html.strip()


# --- robust image src fixer (handles " and ') ---
def _replace_img_src(html: str) -> str:
    """
    Normalize any <img src=...> to file:///app/public/<basename>, preserving quote type.
    Also strips leading slashes and ignores querystrings/fragments.
    """

    def repl(m):
        quote, original = m.group(1), m.group(2)
        # Parse & normalize to basename
        parsed = urlparse(original)
        path = parsed.path or original
        filename = os.path.basename(path.lstrip("/"))
        if not filename:
            return f"src={quote}{original}{quote}"
        return f"src={quote}file:///app/public/{filename}{quote}"

    return re.sub(r'src=(["\'])([^"\']+)\1', repl, html)


def personalize_html(template_content, data):
    """Generate personalized HTML from template and quiz data."""

    def bold_prefix(text: str) -> str:
        return re.sub(r"^([^:]+:)", r"<strong>\1</strong>", text, count=1)

    # Make image URLs WeasyPrint-friendly (like your working version, but more robust)
    template_content = _replace_img_src(template_content)

    logger.info(f"🔍 Personalizing HTML with data keys: {list(data.keys())}")

    preferred_instrument = data.get("q8", "")
    broker_button = get_broker_button(preferred_instrument)

    replacements = {
        "{NAME}": data.get("name", ""),
        "{EMAIL}": data.get("email", ""),
        "{PHONE}": data.get("phone", ""),
        "{AGE}": data.get("age", ""),
        "{ADDRESS}": data.get("address", ""),
        "{BROKER_BUTTON}": broker_button,
        "{TRADING_LEVEL}": data.get("q1", ""),
        "{TRADING_STYLE}": data.get("q3", ""),
        "{TRADING_GOALS}": data.get("q4", ""),
        "{AVAILABILITY}": data.get("q5", ""),
        "{PREFERRED_INSTRUMENT}": preferred_instrument,
        "{RISK_MANAGEMENT}": data.get("risk_management", ""),
        "{PRELIMINARY_ADVICE}": "Start small and track your trades daily.",
    }

    missing_responses = []
    for i in range(1, 21):
        q_key = f"q{i}"
        user_answer_raw = data.get(q_key, "")
        available_options = list(RESPONSE_LOGIC.get(q_key, {}).keys())
        user_answer = normalize_answer(q_key, user_answer_raw, available_options)

        response = ""
        if q_key in RESPONSE_LOGIC:
            if user_answer in RESPONSE_LOGIC[q_key]:
                response = RESPONSE_LOGIC[q_key][user_answer]
            elif available_options:
                fallback = available_options[0]
                response = RESPONSE_LOGIC[q_key][fallback]
                logger.warning(f"Fallback for {q_key}: '{fallback}'")
            else:
                response = f"No content available for your answer to {q_key}."
                missing_responses.append(q_key)
        else:
            response = f"Your personalized {q_key} response will be added soon."
            missing_responses.append(q_key)

        response = bold_prefix(response.strip())
        replacements[f"{{Q{i}_RESPONSE}}"] = response

    if missing_responses:
        logger.warning(f"Missing responses for: {missing_responses}")

    for placeholder, value in replacements.items():
        template_content = template_content.replace(placeholder, str(value))

    return template_content


# --- Pagination helpers (version-agnostic) ---
def paginate_submissions(page, per_page):
    """Works on Flask-SQLAlchemy 2.x and 3.x."""
    try:
        stmt = select(FormSubmission).order_by(FormSubmission.timestamp.desc())
        return db.paginate(stmt, page=page, per_page=per_page, error_out=False)
    except Exception:
        # Legacy fallback
        return FormSubmission.query.order_by(FormSubmission.timestamp.desc()).paginate(
            page=page, per_page=per_page, error_out=False
        )


def row_to_dict(row):
    d = {col.name: getattr(row, col.name) for col in row.__table__.columns}
    ts = d.get("timestamp")
    if isinstance(ts, datetime):
        d["timestamp"] = ts.isoformat()  # JS-friendly for new Date(...)
    return d


# --- Routes ---
@app.route("/")
def home():
    return jsonify(
        {
            "status": "success",
            "message": "✅ TradeIT API is running!",
            "version": "1.0.0",
            "environment": os.getenv("FLASK_ENV", "production"),
        }
    )


@app.route("/health")
@limiter.exempt  # Add this line to exempt health checks from rate limiting
def health_check():
    """Health check endpoint for deployment platforms"""
    try:
        with app.app_context():
            db.session.execute(text("SELECT 1"))
        db_status = "healthy"
    except Exception as e:
        db_status = f"unhealthy: {str(e)}"
    return jsonify(
        {
            "status": "healthy" if db_status == "healthy" else "degraded",
            "database": db_status,
            "celery": "enabled" if CELERY_ENABLED else "disabled",
            "timestamp": datetime.utcnow().isoformat(),
        }
    )


@app.route("/admin/submissions")
@limiter.limit("3 per minute")
@requires_auth
def view_submissions():
    try:
        page = request.args.get("page", 1, type=int)
        per_page = 50
        pagination = paginate_submissions(page, per_page)
        items = getattr(pagination, "items", pagination)
        submission_dicts = [row_to_dict(s) for s in items]

        return render_template(
            "submissions.html", submissions=submission_dicts, pagination=pagination
        )
    except Exception as e:
        logger.error("Error viewing submissions", exc_info=True)
        return jsonify({"error": "Failed to load submissions"}), 500


@app.route("/admin/export_csv")
@requires_auth
def export_csv():
    try:

        def generate_rows():
            column_names = [col.name for col in FormSubmission.__table__.columns]
            output = io.StringIO()
            writer = csv.writer(output)

            # Write header
            writer.writerow(column_names)
            yield output.getvalue()
            output.seek(0)
            output.truncate(0)

            # Stream rows with yield_per
            query = db.session.query(FormSubmission).yield_per(100)
            for row in query:
                writer.writerow([getattr(row, col) for col in column_names])
                yield output.getvalue()
                output.seek(0)
                output.truncate(0)

        def stream_with_context():
            with app.app_context():
                yield from generate_rows()

        return Response(
            stream_with_context(),
            mimetype="text/csv",
            headers={
                "Content-Disposition": "attachment; filename=form_submissions.csv"
            },
        )
    except Exception as e:
        logger.error(f"CSV export error: {e}")
        return jsonify({"error": "Failed to export CSV"}), 500


@app.route("/submit_form", methods=["POST", "OPTIONS"])
@limiter.limit("5 per minute")
def submit_form():
    # Handle preflight requests
    if request.method == "OPTIONS":
        return jsonify({"message": "OK"})

    # Log submission attempt
    security_logger.info(f"Form submission attempt from IP: {request.remote_addr}")

    try:
        data = request.get_json()
        if not data:
            return jsonify({"error": "Invalid data"}), 400

        # Sanitize all input data
        data = sanitize_form_data(data)

        # Validate email
        try:
            validated_email = validate_email(data.get("email", ""))
            data["email"] = validated_email.email
        except EmailNotValidError as e:
            security_logger.warning(
                f"Invalid email submission attempt: {data.get('email', '')} from IP: {request.remote_addr}"
            )
            return jsonify({"error": "Invalid email address"}), 400

        name = data.get("name", "User")
        email = data.get("email", "noemail@unknown.com")

        logger.info(f"✅ Received form data for {name} ({email})")
        security_logger.info(
            f"Successful form submission for {email} from IP: {request.remote_addr}"
        )

        # Fix for q20 normalization problem
        if data.get("q20") == "Can't stick to plan":
            data["q20"] = "Can't stick to plan"

        # --- Store full submission in database ---
        submission = FormSubmission(
            name=data.get("name"),
            email=data.get("email"),
            phone=data.get("phone"),
            age=data.get("age"),
            address=data.get("address"),
            social_media=data.get("social_media"),
            job_status=data.get("job_status"),
            occupation=data.get("occupation"),
            annual_income=data.get("annual_income"),
            marital_status=data.get("marital_status"),
            children=data.get("children"),
            risk_management=data.get("risk_management"),
            q1=data.get("q1"),
            q2=data.get("q2"),
            q3=data.get("q3"),
            q4=data.get("q4"),
            q5=data.get("q5"),
            q6=data.get("q6"),
            q7=data.get("q7"),
            q8=data.get("q8"),
            q9=data.get("q9"),
            q10=data.get("q10"),
            q11=data.get("q11"),
            q12=data.get("q12"),
            q13=data.get("q13"),
            q14=data.get("q14"),
            q15=data.get("q15"),
            q16=data.get("q16"),
            q17=data.get("q17"),
            q18=data.get("q18"),
            q19=data.get("q19"),
            q20=data.get("q20"),
        )

        db.session.add(submission)
        db.session.commit()
        logger.info("✅ Form submission saved to database")

        # 🔔 --- Notify the application portal (TradeIT Plan requested) ---
        try:
            PORTAL_API_BASE_URL = os.environ.get("PORTAL_API_BASE_URL")
            PLAN_WEBHOOK_SECRET = os.environ.get("PLAN_WEBHOOK_SECRET")

            if PORTAL_API_BASE_URL and PLAN_WEBHOOK_SECRET and email:
                r = requests.post(
                    f"{PORTAL_API_BASE_URL}/api/users/plan-request-webhook",
                    json={"email": email, "requestedAt": datetime.utcnow().isoformat()},
                    headers={
                        "Content-Type": "application/json",
                        "x-webhook-secret": PLAN_WEBHOOK_SECRET,
                    },
                    timeout=10,
                )
                if r.status_code >= 400:
                    logger.warning(
                        f"⚠️ plan-request-webhook failed: {r.status_code} {r.text}"
                    )
            else:
                logger.warning(
                    "⚠️ Skipped plan-request-webhook (missing PORTAL_API_BASE_URL/PLAN_WEBHOOK_SECRET or email)"
                )
        except Exception as e:
            logger.exception("❌ Error calling plan-request-webhook")
        # 🔔 --- end webhook ---

        # --- Generate PDF ---
        template_path = select_template(data.get("q8", ""))
        with open(template_path, "r") as f:
            template_content = f.read()

        # Personalize HTML
        html_content = personalize_html(template_content, data)

        # --- Generate PDF filename ---
        safe_name = re.sub(r"[^a-zA-Z0-9_-]", "_", name.strip())
        timestamp = datetime.now().strftime("%Y%m%d%H%M%S")
        pdf_filename = f"{safe_name}__{timestamp}.pdf"
        pdf_path = os.path.join(PDF_FOLDER, pdf_filename)

        # --- Generate PDF and send email ---
        if CELERY_ENABLED:
            try:
                generate_pdf_task.apply_async(
                    args=[html_content, pdf_path, BASE_DIR, email, name, pdf_filename]
                )
                message = "Form submitted. Your PDF is being generated and will be emailed to you shortly."
            except Exception as e:
                logger.error(f"Celery task failed, falling back to sync: {e}")
                try:
                    generate_pdf_sync(html_content, pdf_path, email, name, pdf_filename)
                    message = "Form submitted and PDF generated successfully. Check your email for the trading plan."
                except Exception as sync_e:
                    logger.error(f"PDF generation failed: {sync_e}")
                    message = "Form submitted but PDF generation failed. Please contact support."
        else:
            try:
                generate_pdf_sync(html_content, pdf_path, email, name, pdf_filename)
                message = "Form submitted and PDF generated successfully. Check your email for the trading plan."
            except Exception as e:
                logger.error(f"PDF generation failed: {e}")
                message = (
                    "Form submitted but PDF generation failed. Please contact support."
                )

        return jsonify(
            {"message": message, "pdf_filename": pdf_filename, "status": "success"}
        )

    except Exception as e:
        logger.error(f"Form submission error: {e}")
        security_logger.error(
            f"Form submission error for IP {request.remote_addr}: {str(e)}"
        )
        import traceback

        traceback.print_exc()
        return (
            jsonify({"error": "An error occurred while processing your request"}),
            500,
        )


def _write_pdf_with_fallback(
    html_content: str, target_path: str, base_url: str = "file:///app"
) -> str:
    """
    Try writing to target_path; on PermissionError fall back to /tmp.
    Returns the actual file path written.
    """
    try:
        os.makedirs(os.path.dirname(target_path), exist_ok=True)
        HTML(string=html_content, base_url=base_url).write_pdf(target_path)
        return target_path
    except PermissionError as pe:
        logger.error(
            f"PermissionError writing PDF to {target_path}: {pe} — falling back to /tmp"
        )
        fallback = os.path.join("/tmp", os.path.basename(target_path))
        HTML(string=html_content, base_url=base_url).write_pdf(fallback)
        return fallback


def generate_pdf_sync(
    html_content, pdf_path, recipient_email, recipient_name, pdf_filename
):
    """Synchronous PDF generation (fallback when Celery is not available)"""
    try:
        logger.info(f"🖨️ Generating PDF synchronously for {recipient_name}...")
        actual_path = _write_pdf_with_fallback(
            html_content, pdf_path, base_url="file:///app"
        )
        if os.path.exists(actual_path):
            file_size = os.path.getsize(actual_path)
            logger.info(
                f"✅ PDF generated: {os.path.basename(actual_path)} ({file_size} bytes)"
            )
            # If fell back to /tmp, update filename/path used for email
            if os.path.dirname(actual_path) != os.path.dirname(pdf_path):
                pdf_path = actual_path
                pdf_filename = os.path.basename(actual_path)
            send_email_sync(recipient_email, recipient_name, pdf_filename)
        else:
            raise Exception(f"PDF file not created at {actual_path}")
    except Exception as e:
        logger.error(f"❌ Synchronous PDF generation failed: {e}")
        raise


def send_email_sync(recipient_email, recipient_name, pdf_filename):
    """Synchronous email sending (fallback when Celery is not available)"""
    # Try primary folder, else /tmp (in case we fell back)
    pdf_path = os.path.join(PDF_FOLDER, pdf_filename)
    if not os.path.exists(pdf_path):
        alt_path = os.path.join("/tmp", pdf_filename)
        pdf_path = alt_path if os.path.exists(alt_path) else pdf_path

    if not os.path.exists(pdf_path):
        logger.error(f"❌ PDF not found: {pdf_filename}")
        return

    try:
        with open(pdf_path, "rb") as f:
            data = f.read()
            encoded_file = base64.b64encode(data).decode()

        sg = sendgrid.SendGridAPIClient(api_key=os.getenv("SENDGRID_API_KEY"))
        from sendgrid.helpers.mail import (
            Mail,
            Email,
            To,
            Content,
            Attachment,
            FileContent,
            FileName,
            FileType,
            Disposition,
            Personalization,
        )

        message = Mail()
        message.from_email = Email(
            "support@tradeitsolutions.com", name="The TradeIT Team"
        )
        personalization = Personalization()
        personalization.add_to(To(recipient_email))
        message.add_personalization(personalization)
        message.subject = "Your Personalized Trading Plan is Ready"

        html_content = f"""
        <html>
        <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #000000;">
            <p>Hi {recipient_name},</p>
            <p>Thank you for taking the time to complete your TradeIT Plan questionnaire.</p>
            <p>Attached below, you'll find your personalized trading plan based on your responses. This plan includes analysis and recommendations tailored to your trading experience, goals, and preferences.</p>
            <p>We recommend that you:</p>
            <ul>
                <li>Review the plan carefully and take notes on key points</li>
                <li>Consider how the recommendations align with your current approach</li>
                <li>Start implementing the suggested strategies gradually</li>
                <li>Keep track of your progress and adjust as needed</li>
            </ul>
            <p>The trading plan includes personalized guidance based on your responses regarding:</p>
            <ul>
                <li>Your experience level and trading style preferences</li>
                <li>Risk management approaches suitable for your situation</li>
                <li>Time availability and market session recommendations</li>
                <li>Instrument selection based on your interests</li>
                <li>Psychological factors and mindset considerations</li>
            </ul>
            <p>If you have questions about any recommendations in your plan, feel free to reply to this email for clarification.</p>
            <p>Best regards,<br>The TradeIT Team</p>
            <hr style="border: none; border-top: 2px solid #000000; margin: 30px 0;">
            <table style="width: 100%; font-size: 12px; color: #666;">
                <tr>
                    <td style="text-align: center;">
                        <strong style="color: #7B61FF; font-size: 14px;">TradeIT Solutions, LLC</strong><br>
                        2911 Turtle Creek Blvd, STE 300<br>
                        Dallas, TX 75219<br><br>
                        <a href="mailto:support@tradeitsolutions.com" style="color: #7B61FF; text-decoration: none;">support@tradeitsolutions.com</a> | 
                        <a href="https://www.tradeitsolutions.com" style="color: #7B61FF; text-decoration: none;">www.tradeitsolutions.com</a>
                    </td>
                </tr>
            </table>
        </body>
        </html>
        """
        text_content = f"""Hi {recipient_name},

Thank you for taking the time to complete your TradeIT Plan questionnaire.

Attached below, you'll find your personalized trading plan based on your responses. This plan includes analysis and recommendations tailored to your trading experience, goals, and preferences.

We recommend that you:
• Review the plan carefully and take notes on key points
• Consider how the recommendations align with your current approach
• Start implementing the suggested strategies gradually
• Keep track of your progress and adjust as needed

The trading plan includes personalized guidance based on your responses regarding:
• Your experience level and trading style preferences
• Risk management approaches suitable for your situation
• Time availability and market session recommendations
• Instrument selection based on your interests
• Psychological factors and mindset considerations

If you have questions about any recommendations in your plan, feel free to reply to this email for clarification.

Best regards,
The TradeIT Team

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

TradeIT Solutions, LLC
2911 Turtle Creek Blvd, STE 300
Dallas, TX 75219

support@tradeitsolutions.com | www.tradeitsolutions.com"""

        message.add_content(Content("text/plain", text_content))
        message.add_content(Content("text/html", html_content))

        attachment = Attachment()
        attachment.file_content = FileContent(encoded_file)
        attachment.file_type = FileType("application/pdf")
        attachment.file_name = FileName(
            f"{recipient_name.strip().replace(' ', '_')}_Trading_Plan.pdf"
        )
        attachment.disposition = Disposition("attachment")
        message.add_attachment(attachment)

        response = sg.send(message)
        logger.info(
            f"✅ Email sent to {recipient_email}. Status Code: {response.status_code}"
        )

    except Exception as e:
        logger.error(f"❌ Email sending failed: {e}")
        raise


# --- Celery Tasks (only if Celery is enabled) ---
generate_pdf_task = None  # Initialize as None
send_email_task = None  # Initialize as None

if CELERY_ENABLED:

    @celery.task
    def generate_pdf_task(
        html_content, pdf_path, base_dir, recipient_email, recipient_name, pdf_filename
    ):
        """Celery task to generate PDF and send email"""
        try:
            logger.info(f"🖨️ Generating PDF with WeasyPrint for {recipient_name}...")
            actual_path = _write_pdf_with_fallback(
                html_content, pdf_path, base_url="file:///app"
            )
            if os.path.exists(actual_path):
                file_size = os.path.getsize(actual_path)
                logger.info(
                    f"✅ PDF generated: {os.path.basename(actual_path)} ({file_size} bytes)"
                )
                # If we wrote to /tmp instead, update the filename for the email step
                if os.path.dirname(actual_path) != os.path.dirname(pdf_path):
                    pdf_filename = os.path.basename(actual_path)
                send_email_task.apply_async(
                    args=[recipient_email, recipient_name, pdf_filename]
                )
                logger.info(f"📧 Email task queued for {recipient_email}")
            else:
                logger.error(
                    f"❌ PDF generation failed: File not found at {actual_path}"
                )
        except Exception as e:
            logger.error(f"❌ PDF generation failed with error: {str(e)}")

    @celery.task
    def send_email_task(recipient_email, recipient_name, pdf_filename):
        """Celery task to send email with PDF attachment"""
        # Try primary folder, else /tmp
        pdf_path = os.path.join(PDF_FOLDER, pdf_filename)
        if not os.path.exists(pdf_path):
            alt_path = os.path.join("/tmp", pdf_filename)
            pdf_path = alt_path if os.path.exists(alt_path) else pdf_path

        if not os.path.exists(pdf_path):
            logger.error(f"❌ PDF not found: {pdf_filename}")
            return
        try:
            with open(pdf_path, "rb") as f:
                data = f.read()
                encoded_file = base64.b64encode(data).decode()

            sg = sendgrid.SendGridAPIClient(api_key=os.getenv("SENDGRID_API_KEY"))
            from sendgrid.helpers.mail import (
                Mail,
                Email,
                To,
                Content,
                Attachment,
                FileContent,
                FileName,
                FileType,
                Disposition,
                Personalization,
            )

            message = Mail()
            message.from_email = Email(
                "support@tradeitsolutions.com", name="The TradeIT Team"
            )
            personalization = Personalization()
            personalization.add_to(To(recipient_email))
            message.add_personalization(personalization)
            message.subject = "Your TradeIT Plan is Ready"

            html_content = f"""
            <html>
            <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #000000;">
                <p>Hi {recipient_name},</p>
                <p>Thank you for taking the time to complete your TradeIT Plan questionnaire.</p>
                <p>Attached below, you'll find your personalized trading plan based on your responses. This plan includes analysis and recommendations tailored to your trading experience, goals, and preferences.</p>
                <p>We recommend that you:</p>
                <ul>
                    <li>Review the plan carefully and take notes on key points</li>
                    <li>Consider how the recommendations align with your current approach</li>
                    <li>Start implementing the suggested strategies gradually</li>
                    <li>Keep track of your progress and adjust as needed</li>
                </ul>
                <p>The trading plan includes personalized guidance based on your responses regarding:</p>
                <ul>
                    <li>Your experience level and trading style preferences</li>
                    <li>Risk management approaches suitable for your situation</li>
                    <li>Time availability and market session recommendations</li>
                    <li>Instrument selection based on your interests</li>
                    <li>Psychological factors and mindset considerations</li>
                </ul>
                <p>If you have questions about any recommendations in your plan, feel free to reply to this email for clarification.</p>
                <p>Best regards,<br>The TradeIT Team</p>
                <hr style="border: none; border-top: 2px solid #000000; margin: 30px 0;">
                <table style="width: 100%; font-size: 12px; color: #666;">
                    <tr>
                        <td style="text-align: center;">
                            <strong style="color: #7B61FF; font-size: 14px;">TradeIT Solutions, LLC</strong><br>
                            2911 Turtle Creek Blvd, STE 300<br>
                            Dallas, TX 75219<br><br>
                            <a href="mailto:support@tradeitsolutions.com" style="color: #7B61FF; text-decoration: none;">support@tradeitsolutions.com</a> | 
                            <a href="https://www.tradeitsolutions.com" style="color: #7B61FF; text-decoration: none;">www.tradeitsolutions.com</a>
                        </td>
                    </tr>
                </table>
            </body>
            </html>
            """
            text_content = f"""Hi {recipient_name},

Thank you for taking the time to complete your TradeIT Plan questionnaire.

Attached below, you'll find your personalized trading plan based on your responses. This plan includes analysis and recommendations tailored to your trading experience, goals, and preferences.

We recommend that you:
• Review the plan carefully and take notes on key points
• Consider how the recommendations align with your current approach
• Start implementing the suggested strategies gradually
• Keep track of your progress and adjust as needed

The trading plan includes personalized guidance based on your responses regarding:
• Your experience level and trading style preferences
• Risk management approaches suitable for your situation
• Time availability and market session recommendations
• Instrument selection based on your interests
• Psychological factors and mindset considerations

If you have questions about any recommendations in your plan, feel free to reply to this email for clarification.

Best regards,
The TradeIT Team

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

TradeIT Solutions, LLC
2911 Turtle Creek Blvd, STE 300
Dallas, TX 75219

support@tradeitsolutions.com | www.tradeitsolutions.com"""

            message.add_content(Content("text/plain", text_content))
            message.add_content(Content("text/html", html_content))

            attachment = Attachment()
            attachment.file_content = FileContent(encoded_file)
            attachment.file_type = FileType("application/pdf")
            attachment.file_name = FileName(
                f"{recipient_name.strip().replace(' ', '_')}_Trading_Plan.pdf"
            )
            attachment.disposition = Disposition("attachment")
            message.add_attachment(attachment)

            response = sg.send(message)
            logger.info(
                f"✅ Email sent to {recipient_email}. Status Code: {response.status_code}"
            )

            # Mark as sent in DB
            with app.app_context():
                try:
                    email_entry = ScheduledEmail.query.filter_by(
                        pdf_filename=pdf_filename
                    ).first()
                    if email_entry:
                        email_entry.sent = True
                        db.session.commit()
                except Exception as e:
                    logger.warning(f"Could not update email status: {e}")

        except Exception as e:
            logger.error(f"❌ SendGrid error sending email to {recipient_email}: {e}")
            import traceback

            traceback.print_exc()

else:
    # Define dummy functions when Celery is not enabled
    def generate_pdf_task(*args, **kwargs):
        raise Exception("Celery is not enabled")

    def send_email_task(*args, **kwargs):
        raise Exception("Celery is not enabled")


# --- Additional Routes ---
@app.route("/download_pdf/<filename>", methods=["GET"])
@limiter.limit("10 per minute")
def download_pdf(filename):
    """Download PDF endpoint with security checks"""
    try:
        if ".." in filename or "/" in filename or "\\" in filename:
            security_logger.warning(
                f"Potential directory traversal attempt with filename: {filename} from IP: {request.remote_addr}"
            )
            return jsonify({"error": "Invalid filename"}), 400
        # Try main folder, else /tmp, else 404
        pdf_path = os.path.join(PDF_FOLDER, filename)
        if not os.path.exists(pdf_path):
            alt_path = os.path.join("/tmp", filename)
            if os.path.exists(alt_path):
                return send_from_directory("/tmp", filename)
            return jsonify({"error": "PDF not found"}), 404
        return send_from_directory(PDF_FOLDER, filename)
    except Exception as e:
        logger.error(f"PDF download error: {e}")
        return jsonify({"error": "PDF not found"}), 404


@app.route("/get_scheduled_emails", methods=["GET"])
@requires_auth
def get_scheduled_emails():
    """Get scheduled emails (admin only)"""
    try:
        emails = ScheduledEmail.query.all()
        result = [
            {
                "email": e.email,
                "name": e.name,
                "pdf_filename": e.pdf_filename,
                "scheduled_time": e.scheduled_time,
                "sent": e.sent,
            }
            for e in emails
        ]
        return jsonify(result)
    except Exception as e:
        logger.error(f"Error getting scheduled emails: {e}")
        return jsonify({"error": "Failed to fetch emails"}), 500


@app.route("/mark_email_sent", methods=["POST"])
@requires_auth
def mark_email_sent():
    """Mark email as sent (admin only)"""
    try:
        data = request.get_json()
        filename = validate_input(data.get("pdf_filename", ""), 200, "pdf_filename")
        if not filename:
            return jsonify({"error": "Invalid filename"}), 400
        email_entry = ScheduledEmail.query.filter_by(pdf_filename=filename).first()
        if email_entry:
            email_entry.sent = True
            db.session.commit()
            return jsonify({"message": "Marked as sent."})
        return jsonify({"error": "Filename not found."}), 404
    except Exception as e:
        logger.error(f"Mark email sent error: {e}")
        return jsonify({"error": "Failed to update email status"}), 500


@app.route("/debug_response_logic", methods=["GET"])
@requires_auth
def debug_response_logic():
    """Debug endpoint for response logic (admin only)"""
    try:
        response_info = {"keys": list(RESPONSE_LOGIC.keys()), "sample_data": {}}
        for q_key in RESPONSE_LOGIC.keys():
            response_info["sample_data"][q_key] = {
                "available_answers": list(RESPONSE_LOGIC[q_key].keys()),
                "sample_response_length": (
                    len(list(RESPONSE_LOGIC[q_key].values())[0])
                    if RESPONSE_LOGIC[q_key]
                    else 0
                ),
            }
        return jsonify(
            {
                "status": "success",
                "response_logic_info": response_info,
                "file_path": RESPONSE_FILE,
            }
        )
    except Exception as e:
        logger.error(f"Debug endpoint error: {e}")
        return jsonify({"status": "error", "message": str(e)}), 500


# --- Error Handlers ---
@app.errorhandler(404)
def not_found_error(error):
    return jsonify({"error": "Endpoint not found"}), 404


@app.errorhandler(500)
def internal_error(error):
    db.session.rollback()
    logger.error(f"Internal server error: {error}")
    return jsonify({"error": "Internal server error"}), 500


@app.errorhandler(413)
def request_entity_too_large(error):
    return jsonify({"error": "File too large. Maximum size is 16MB"}), 413


@app.errorhandler(429)
def ratelimit_handler(e):
    security_logger.warning(
        f"Rate limit exceeded for IP: {request.remote_addr} "
        f"on endpoint: {request.full_path} (method: {request.method})"
    )
    return jsonify({"error": f"Rate limit exceeded: {e.description}"}), 429


@app.errorhandler(Exception)
def handle_exception(e):
    logger.error(f"Unhandled exception: {e}")
    import traceback

    traceback.print_exc()
    return jsonify({"error": "An unexpected error occurred"}), 500


# --- Application initialization ---
def initialize_app():
    """Initialize the application"""
    logger.info("🚀 Initializing TradeIT application...")
    with app.app_context():
        try:
            db.create_all()
            logger.info("✅ Database tables initialized")
            db.session.execute(text("SELECT 1"))
            logger.info("✅ Database connection verified")
        except Exception as e:
            logger.error(f"❌ Database initialization failed: {e}")


initialize_app()

if __name__ == "__main__":
    print("\n" + "=" * 50)
    print("🔒 SECURITY CHECKLIST:")
    print("=" * 50)
    print("✓ Set strong SECRET_KEY in .env")
    print("✓ Change default ADMIN_PASSWORD")
    print("✓ Configure ALLOWED_ORIGINS for production")
    print("✓ Enable HTTPS in production")
    print("✓ Review rate limits for your use case")
    print("=" * 50 + "\n")

    def signal_handler(sig, frame):
        logger.info("Received shutdown signal, cleaning up...")
        sys.exit(0)

    signal.signal(signal.SIGTERM, signal_handler)
    signal.signal(signal.SIGINT, signal_handler)

    app.run(host="0.0.0.0", port=int(os.environ.get("PORT", 5000)), debug=True)
