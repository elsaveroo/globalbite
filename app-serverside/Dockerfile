FROM python:3.10-slim
WORKDIR /app
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt
COPY . .
ENV PORT=8080
# Load test finding: a single uvicorn process got overwhelmed at 50+ concurrent
# users (ConnectionResetError on GET endpoints). Running multiple worker
# processes lets the OS distribute incoming connections across them.
# Tune WEB_CONCURRENCY to the host's CPU count in production.
ENV WEB_CONCURRENCY=4
CMD uvicorn main:app --host 0.0.0.0 --port $PORT --workers $WEB_CONCURRENCY
