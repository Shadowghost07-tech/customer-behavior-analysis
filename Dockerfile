FROM python:3.12-slim

WORKDIR /app

# Install dependencies first (layer-cached unless requirements change)
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# Copy source
COPY main.py .
COPY data/ ./data/

# Expose port
EXPOSE 8000

# Start — Parquet cache is built on first request if not present
CMD ["uvicorn", "main:app", "--host", "0.0.0.0", "--port", "8000"]
