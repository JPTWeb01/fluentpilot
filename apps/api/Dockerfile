# Build context is the repo root (see infra/docker/docker-compose.yml) so the
# image can include services/ai, which requirements.txt installs as
# `-e ../../services/ai` — from WORKDIR /app that resolves to /services/ai.
FROM python:3.12-slim

ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1

WORKDIR /app

COPY services/ai /services/ai
COPY apps/api/requirements.txt ./
RUN pip install --no-cache-dir -r requirements.txt

COPY apps/api .

EXPOSE 8000

# Apply any pending database migrations, then start the API.
CMD ["sh", "-c", "alembic upgrade head && exec uvicorn src.main:app --host 0.0.0.0 --port 8000"]
