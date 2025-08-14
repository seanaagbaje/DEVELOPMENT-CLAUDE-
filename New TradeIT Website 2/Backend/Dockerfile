# Backend/Dockerfile
FROM python:3.10

# Install system dependencies for WeasyPrint and PostgreSQL
RUN apt-get update && \
apt-get install -y --no-install-recommends \
postgresql-client \
build-essential \
libpq-dev \
libpango-1.0-0 \
libpangocairo-1.0-0 \
libcairo2 \
libgdk-pixbuf-2.0-0 \
libffi-dev \
shared-mime-info \
fonts-dejavu \
fonts-liberation \
fonts-freefont-ttf \
fonts-noto \
curl \
&& rm -rf /var/lib/apt/lists/*
# Set working directory
WORKDIR /app

# Copy requirements first for better caching
COPY requirements.txt .
RUN pip install --no-cache-dir --upgrade pip
RUN pip install --no-cache-dir -r requirements.txt

# Copy application code
COPY . .

# Create necessary directories
RUN mkdir -p personalized_pdfs downloaded_images static/images logs templates \
    && chmod -R 755 personalized_pdfs downloaded_images static logs templates

# Create non-root user for security
RUN useradd --create-home --shell /bin/bash app \
    && chown -R app:app /app
USER app

# Set environment variables
ENV PYTHONUNBUFFERED=1
ENV FLASK_APP=app.py
ENV PYTHONPATH=/app

# Health check
HEALTHCHECK --interval=30s --timeout=30s --start-period=5s --retries=3 \
    CMD curl -f http://localhost:$PORT/health || exit 1

# Expose port
EXPOSE 5000

# Default command
CMD ["gunicorn", "--bind", "0.0.0.0:5000", "--workers", "4", "--timeout", "120", "app:app"]