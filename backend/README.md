# Margin — Backend API

A FastAPI + MongoDB backend for the Margin book-tracking application.

## Prerequisites

- Python 3.12+
- MongoDB (local instance or Atlas connection string)

## Setup

1. **Create and activate a virtual environment:**

   ```bash
   python -m venv .venv
   # Linux / macOS
   source .venv/bin/activate
   # Windows
   .venv\Scripts\activate
   ```

2. **Install dependencies:**

   ```bash
   pip install -r requirements.txt
   ```

3. **Configure environment variables:**

   ```bash
   cp .env.example .env
   ```

   Edit `.env` and set at minimum:
   - `MONGODB_URL` — your MongoDB connection string
   - `SECRET_KEY` — a strong random secret for JWT signing
   - `GOOGLE_BOOKS_API_KEY` — your Google Books API key (optional)

4. **Run the development server:**

   ```bash
   uvicorn app.main:app --reload --port 8000
   ```

   The API will be available at `http://localhost:8000`.
   Interactive docs are at `http://localhost:8000/docs`.

## Docker

```bash
docker build -t margin-backend .
docker run -p 8000:8000 --env-file .env margin-backend
```

## Testing

```bash
pytest
```

## License

This project is private and proprietary.
