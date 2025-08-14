#!/bin/bash
set -e

echo "🚀 Starting TradeIT Application (Optimized for Scale)..."

# Function to wait for database
wait_for_db() {
    echo "⏳ Waiting for database connection..."
    
    if [ -n "$DATABASE_URL" ]; then
        python3 -c "
import os
import time
import psycopg2
from urllib.parse import urlparse

max_retries = 30
retry_count = 0

db_url = os.environ.get('DATABASE_URL')
if db_url:
    parsed = urlparse(db_url)
    
    while retry_count < max_retries:
        try:
            conn = psycopg2.connect(
                host=parsed.hostname,
                port=parsed.port or 5432,
                user=parsed.username,
                password=parsed.password,
                database=parsed.path[1:]
            )
            conn.close()
            print('✅ Database connection successful!')
            break
        except Exception as e:
            retry_count += 1
            print(f'⏳ Database not ready (attempt {retry_count}/{max_retries}): {str(e)}')
            time.sleep(2)
    
    if retry_count >= max_retries:
        print('❌ Failed to connect to database after maximum retries')
        exit(1)
"
    else
        echo "⚠️ No DATABASE_URL found, skipping database wait"
    fi
}

# Function to check if database needs initialization
check_database_health() {
    echo "🔍 Checking database health..."
    
    python3 -c "
import os
import psycopg2
from urllib.parse import urlparse

db_url = os.environ.get('DATABASE_URL')
if db_url:
    parsed = urlparse(db_url)
    try:
        conn = psycopg2.connect(
            host=parsed.hostname,
            port=parsed.port or 5432,
            user=parsed.username,
            password=parsed.password,
            database=parsed.path[1:]
        )
        cursor = conn.cursor()
        
        # Check if tables exist
        cursor.execute(\"\"\"
            SELECT EXISTS (
                SELECT FROM information_schema.tables 
                WHERE table_name = 'form_submission'
            );
        \"\"\")
        tables_exist = cursor.fetchone()[0]
        
        if tables_exist:
            # Tables exist - check if we can insert (test sequence)
            try:
                # Test if sequences work by trying a dummy insert/rollback
                cursor.execute('BEGIN;')
                cursor.execute(\"\"\"
                    INSERT INTO form_submission (name, email) 
                    VALUES ('test', 'test@test.com') 
                    RETURNING id;
                \"\"\")
                result = cursor.fetchone()
                cursor.execute('ROLLBACK;')
                
                if result and result[0]:
                    print('✅ Database is healthy - tables and sequences work')
                    exit(0)
                else:
                    print('⚠️ Sequences not working properly')
                    exit(1)
                    
            except Exception as e:
                cursor.execute('ROLLBACK;')
                print(f'⚠️ Tables exist but sequences need repair: {str(e)}')
                exit(1)
        else:
            print('🆕 Fresh database - needs initialization')
            exit(2)
            
        cursor.close()
        conn.close()
            
    except Exception as e:
        print(f'❌ Database health check failed: {e}')
        exit(3)
"
}

# Function to fix sequences
fix_sequences() {
    echo "🔧 Fixing database sequences..."
    
    python3 -c "
import os
import psycopg2
from urllib.parse import urlparse

db_url = os.environ.get('DATABASE_URL')
if db_url:
    parsed = urlparse(db_url)
    try:
        conn = psycopg2.connect(
            host=parsed.hostname,
            port=parsed.port or 5432,
            user=parsed.username,
            password=parsed.password,
            database=parsed.path[1:]
        )
        cursor = conn.cursor()
        
        # Fix sequences by resetting them properly
        cursor.execute(\"\"\"
            -- Ensure sequences exist and are owned by the right columns
            ALTER SEQUENCE IF EXISTS form_submission_id_seq OWNED BY form_submission.id;
            ALTER SEQUENCE IF EXISTS scheduled_email_id_seq OWNED BY scheduled_email.id;
            
            -- Reset sequences to correct values based on existing data
            SELECT setval('form_submission_id_seq', COALESCE((SELECT MAX(id) FROM form_submission), 0) + 1, false);
            SELECT setval('scheduled_email_id_seq', COALESCE((SELECT MAX(id) FROM scheduled_email), 0) + 1, false);
            
            -- Set column defaults to use sequences
            ALTER TABLE form_submission ALTER COLUMN id SET DEFAULT nextval('form_submission_id_seq');
            ALTER TABLE scheduled_email ALTER COLUMN id SET DEFAULT nextval('scheduled_email_id_seq');
        \"\"\")
        
        # Test that sequences work
        cursor.execute('BEGIN;')
        cursor.execute(\"\"\"
            INSERT INTO form_submission (name, email) 
            VALUES ('test', 'test@test.com') 
            RETURNING id;
        \"\"\")
        result = cursor.fetchone()
        cursor.execute('ROLLBACK;')
        
        if result and result[0]:
            conn.commit()
            print(f'✅ Sequences fixed - test insert returned ID: {result[0]}')
        else:
            print('❌ Sequence fix failed - no ID returned')
            exit(1)
            
        cursor.close()
        conn.close()
    except Exception as e:
        print(f'❌ Sequence fix failed: {e}')
        exit(1)
"
}

# Function to initialize fresh database
init_fresh_database() {
    echo "🆕 Initializing fresh database..."
    
    # Clean slate - remove migrations if they exist
    if [ -d "migrations" ]; then
        echo "🗑️ Removing existing migrations for fresh start..."
        rm -rf migrations 2>/dev/null || echo "⚠️ Could not remove migrations"
    fi
    
    # Initialize Flask-Migrate
    echo "🔧 Setting up Flask-Migrate..."
    flask db init
    
    echo "📝 Creating migration..."
    flask db migrate -m "Initial migration"
    
    echo "⬆️ Applying migration..."
    flask db upgrade
    
    echo "✅ Fresh database initialization complete!"
}

# Function to create tables directly (ultimate fallback)
create_tables_fallback() {
    echo "🔄 Creating tables directly (fallback)..."
    python3 -c "
from app import app, db
with app.app_context():
    try:
        db.create_all()
        print('✅ Tables created successfully via SQLAlchemy')
    except Exception as e:
        print(f'❌ Direct table creation failed: {e}')
        exit(1)
"
}

# Function to calculate optimal worker configuration
calculate_workers() {
    # Get number of CPU cores
    CPU_CORES=$(nproc 2>/dev/null || echo "2")
    
    # Calculate workers based on workload type
    if [ "$WORKLOAD_TYPE" = "cpu_intensive" ]; then
        # For CPU-intensive work (PDF generation), use CPU cores
        WORKERS=$CPU_CORES
        WORKER_CLASS="sync"
        THREADS=1
        WORKER_CONNECTIONS=1000
    elif [ "$WORKLOAD_TYPE" = "io_intensive" ]; then
        # For I/O intensive work, use async workers
        WORKERS=$(( (CPU_CORES * 2) + 1 ))
        WORKER_CLASS="gevent"
        THREADS=1
        WORKER_CONNECTIONS=1000
    else
        # Balanced approach - good for mixed workloads
        WORKERS=$(( (CPU_CORES * 2) + 1 ))
        WORKER_CLASS="gthread"
        THREADS=2
        WORKER_CONNECTIONS=1000
    fi
    
    # Cap workers at reasonable limits
    if [ $WORKERS -gt 12 ]; then
        WORKERS=12
    fi
    
    echo "🔧 Calculated configuration:"
    echo "   CPU Cores: $CPU_CORES"
    echo "   Workers: $WORKERS"
    echo "   Worker Class: $WORKER_CLASS"
    echo "   Threads per Worker: $THREADS"
    echo "   Worker Connections: $WORKER_CONNECTIONS"
    echo "   Max Concurrent Requests: $(( WORKERS * THREADS * WORKER_CONNECTIONS ))"
}

# Function to optimize system settings
optimize_system() {
    echo "🔧 Optimizing system settings..."
    
    # Set file descriptor limits (if running with appropriate permissions)
    if [ "$(id -u)" = "0" ]; then
        # Running as root - can set system limits
        echo "* soft nofile 65536" >> /etc/security/limits.conf 2>/dev/null || true
        echo "* hard nofile 65536" >> /etc/security/limits.conf 2>/dev/null || true
        ulimit -n 65536 2>/dev/null || echo "⚠️ Could not set file descriptor limit"
    else
        # Non-root - try to set what we can
        ulimit -n 8192 2>/dev/null || echo "⚠️ Could not set file descriptor limit (non-root)"
    fi
    
    # Disable Python bytecode generation to save memory
    export PYTHONDONTWRITEBYTECODE=1
    
    # Enable Python optimization
    export PYTHONOPTIMIZE=1
    
    # Set memory limits for better garbage collection
    export PYTHONHASHSEED=random
    
    echo "✅ System optimization complete"
}

# Main execution
main() {
    # Optimize system first
    optimize_system
    
    # Wait for database to be available
    wait_for_db
    
    # Check what state the database is in
    check_database_health
    db_status=$?
    
    case $db_status in
        0)
            echo "✅ Database is healthy - starting application"
            ;;
        1)
            echo "🔧 Database needs sequence repair"
            if fix_sequences; then
                echo "✅ Sequences repaired successfully"
            else
                echo "❌ Sequence repair failed - trying fresh initialization"
                init_fresh_database
            fi
            ;;
        2)
            echo "🆕 Fresh database detected - initializing"
            if init_fresh_database; then
                echo "✅ Database initialized successfully"
            else
                echo "⚠️ Migration failed, trying direct table creation"
                create_tables_fallback
            fi
            ;;
        3)
            echo "❌ Database issues detected - trying direct table creation"
            create_tables_fallback
            ;;
        *)
            echo "❌ Unknown database status - trying direct table creation"
            create_tables_fallback
            ;;
    esac
    
    # Calculate optimal worker configuration
    calculate_workers
    
    # Final verification
    echo "🔍 Final verification..."
    python3 -c "
from app import app, db
from sqlalchemy import text
with app.app_context():
    try:
        # Test database connection
        db.session.execute(text('SELECT 1'))
        print('✅ Database connection verified')
        
        # Test that we can access tables
        result = db.session.execute(text('SELECT COUNT(*) FROM form_submission'))
        count = result.scalar()
        print(f'✅ form_submission table accessible - {count} records')
        
    except Exception as e:
        print(f'❌ Final verification failed: {e}')
        exit(1)
"
    
    # Start the application with optimized settings
    echo "🚀 Starting Gunicorn server with optimized configuration..."
    
    # Set environment-specific defaults
    TIMEOUT=${TIMEOUT:-30}  # Reduced from 120 to 30 seconds
    KEEP_ALIVE=${KEEP_ALIVE:-5}
    MAX_REQUESTS=${MAX_REQUESTS:-1000}
    MAX_REQUESTS_JITTER=${MAX_REQUESTS_JITTER:-100}
    WORKLOAD_TYPE=${WORKLOAD_TYPE:-balanced}  # cpu_intensive, io_intensive, or balanced
    
    if [ "$FLASK_ENV" = "development" ]; then
        echo "🔧 Starting in development mode with basic optimization..."
        exec gunicorn \
            --bind 0.0.0.0:5000 \
            --workers $WORKERS \
            --worker-class $WORKER_CLASS \
            --threads $THREADS \
            --timeout $TIMEOUT \
            --keep-alive $KEEP_ALIVE \
            --reload \
            --access-logfile - \
            --error-logfile - \
            --log-level info \
            app:app
    else
        echo "🏭 Starting in production mode with full optimization..."
        
        # Additional production settings
        PRELOAD=${PRELOAD:-true}
        
        if [ "$WORKER_CLASS" = "gevent" ]; then
            # Async workers with gevent
            exec gunicorn \
                --bind 0.0.0.0:5000 \
                --workers $WORKERS \
                --worker-class gevent \
                --worker-connections $WORKER_CONNECTIONS \
                --timeout $TIMEOUT \
                --keep-alive $KEEP_ALIVE \
                --max-requests $MAX_REQUESTS \
                --max-requests-jitter $MAX_REQUESTS_JITTER \
                --preload-app \
                --access-logfile - \
                --error-logfile - \
                --log-level warning \
                --worker-tmp-dir /dev/shm \
                app:app
        elif [ "$WORKER_CLASS" = "gthread" ]; then
            # Threaded workers
            exec gunicorn \
                --bind 0.0.0.0:5000 \
                --workers $WORKERS \
                --worker-class gthread \
                --threads $THREADS \
                --timeout $TIMEOUT \
                --keep-alive $KEEP_ALIVE \
                --max-requests $MAX_REQUESTS \
                --max-requests-jitter $MAX_REQUESTS_JITTER \
                --preload-app \
                --access-logfile - \
                --error-logfile - \
                --log-level warning \
                --worker-tmp-dir /dev/shm \
                app:app
        else
            # Sync workers (CPU intensive)
            exec gunicorn \
                --bind 0.0.0.0:5000 \
                --workers $WORKERS \
                --worker-class sync \
                --timeout $TIMEOUT \
                --keep-alive $KEEP_ALIVE \
                --max-requests $MAX_REQUESTS \
                --max-requests-jitter $MAX_REQUESTS_JITTER \
                --preload-app \
                --access-logfile - \
                --error-logfile - \
                --log-level warning \
                --worker-tmp-dir /dev/shm \
                app:app
        fi
    fi
}

# Environment variable help
if [ "$1" = "--help" ] || [ "$1" = "-h" ]; then
    echo "TradeIT Optimized Startup Script"
    echo "================================"
    echo ""
    echo "Environment Variables:"
    echo "  WORKLOAD_TYPE       - cpu_intensive, io_intensive, or balanced (default: balanced)"
    echo "  TIMEOUT             - Request timeout in seconds (default: 30)"
    echo "  KEEP_ALIVE          - Keep-alive timeout (default: 5)"
    echo "  MAX_REQUESTS        - Max requests per worker before restart (default: 1000)"
    echo "  MAX_REQUESTS_JITTER - Random jitter for max requests (default: 100)"
    echo "  FLASK_ENV           - development or production"
    echo ""
    echo "Examples:"
    echo "  # For PDF-heavy workload"
    echo "  WORKLOAD_TYPE=cpu_intensive ./start.sh"
    echo ""
    echo "  # For high-traffic API"
    echo "  WORKLOAD_TYPE=io_intensive ./start.sh"
    echo ""
    echo "  # Balanced (default)"
    echo "  WORKLOAD_TYPE=balanced ./start.sh"
    exit 0
fi

# Run main function
main