# Margin — A Calm Reading Tracker

Margin is a privacy-focused, design-led reading tracker for people who value a distraction-free way to log books, track progress, capture quotes, set goals, and visualize their reading journey.

## Tech Stack

| Layer      | Technology                                                        |
| ---------- | ----------------------------------------------------------------- |
| Frontend   | React 18, Vite, Zustand, TanStack Query, Tailwind CSS, Radix UI  |
| Backend    | FastAPI (Python 3.12, async), Beanie ODM                          |
| Database   | MongoDB 7 (Atlas in production, local via Docker for development) |
| External   | Open Library API, Google Books API                                |

## Project Structure

```
code/
├── backend/               # FastAPI backend
│   ├── app/               # Application package
│   │   ├── main.py        # FastAPI app entrypoint
│   │   ├── models/        # Beanie ODM document models
│   │   ├── routers/       # API route handlers
│   │   ├── schemas/       # Pydantic request/response schemas
│   │   ├── services/      # Business logic layer
│   │   └── config.py      # Settings and configuration
│   ├── requirements.txt   # Pinned Python dependencies
│   ├── Dockerfile         # Backend container image
│   └── .env.example       # Environment variable template
├── frontend/              # React + Vite SPA
│   ├── src/               # Application source
│   │   ├── components/    # Reusable UI components
│   │   ├── pages/         # Route-level page components
│   │   ├── api/           # API client and hooks
│   │   ├── stores/        # Zustand state stores
│   │   └── main.jsx       # Application entry point
│   ├── package.json       # Node dependencies and scripts
│   ├── vite.config.js     # Vite build configuration
│   └── .env.example       # Environment variable template
├── docker-compose.yml     # Multi-service orchestration
├── .gitignore             # Repository ignore rules
└── README.md              # This file
```

## Getting Started

### Option 1 — Docker Compose (recommended)

The fastest way to run the full stack locally:

```bash
cd code

# Copy environment files
cp backend/.env.example backend/.env

# Start all services (backend, frontend, MongoDB)
docker-compose up --build
```

| Service  | URL                          |
| -------- | ---------------------------- |
| Frontend | http://localhost:5173        |
| Backend  | http://localhost:8000        |
| API Docs | http://localhost:8000/docs   |
| MongoDB  | mongodb://localhost:27017    |

### Option 2 — Manual Setup

#### Backend

```bash
cd code/backend

# Create and activate a virtual environment
python -m venv .venv
# Linux / macOS
source .venv/bin/activate
# Windows
.venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Configure environment
cp .env.example .env
# Edit .env — set MONGODB_URL, SECRET_KEY, etc.

# Start the development server
uvicorn app.main:app --reload --port 8000
```

The API will be available at `http://localhost:8000` with interactive docs at `http://localhost:8000/docs`.

#### Frontend

```bash
cd code/frontend

# Install dependencies
npm install

# Start the development server
npm run dev
```

The frontend will be available at `http://localhost:5173`.

> **Note:** The frontend expects the backend API at `http://localhost:8000` by default. Set the `VITE_API_URL` environment variable to override.

## Environment Variables

### Backend (`backend/.env`)

| Variable                   | Description                                  | Default                              |
| -------------------------- | -------------------------------------------- | ------------------------------------ |
| `MONGODB_URL`              | MongoDB connection string                    | `mongodb://localhost:27017/margin`   |
| `SECRET_KEY`               | JWT signing secret (change in production!)   | `change-me-in-production`            |
| `ALGORITHM`                | JWT signing algorithm                        | `HS256`                              |
| `ACCESS_TOKEN_EXPIRE_MINUTES` | Token expiry in minutes                   | `60`                                 |
| `ALLOWED_ORIGINS`          | Comma-separated CORS origins                 | `http://localhost:5173`              |
| `OPEN_LIBRARY_API_URL`     | Open Library base URL                        | `https://openlibrary.org`            |
| `GOOGLE_BOOKS_API_KEY`     | Google Books API key (optional)              | —                                    |
| `BCRYPT_ROUNDS`            | bcrypt hashing rounds                        | `12`                                 |
| `MAX_CSV_SIZE_MB`          | Max Goodreads CSV upload size                | `10`                                 |
| `RATE_LIMIT_LOGIN`         | Login attempts per minute                    | `5`                                  |
| `RATE_LIMIT_SEARCH`        | Search requests per minute                   | `10`                                 |
| `RATE_LIMIT_GENERAL`       | General requests per minute                  | `60`                                 |

### Frontend (`frontend/.env`)

| Variable       | Description                  | Default                    |
| -------------- | ---------------------------- | -------------------------- |
| `VITE_API_URL` | Backend API base URL         | `http://localhost:8000`    |

## API Overview

All API routes are prefixed with `/api`. Key endpoints:

| Method | Endpoint                                    | Description                        |
| ------ | ------------------------------------------- | ---------------------------------- |
| POST   | `/api/auth/register`                        | Register a new user                |
| POST   | `/api/auth/login`                           | Log in and receive a JWT           |
| GET    | `/api/books/search`                         | Search books (Open Library/Google) |
| POST   | `/api/library`                              | Add a book to your library         |
| GET    | `/api/library`                              | List your library entries          |
| PATCH  | `/api/library/{entryId}`                    | Update a library entry             |
| DELETE | `/api/library/{entryId}`                    | Remove a book from your library    |
| POST   | `/api/library/{entryId}/sessions`           | Log a reading session              |
| POST   | `/api/library/{entryId}/highlights`         | Add a highlight or quote           |
| GET    | `/api/stats`                                | Get reading statistics             |
| GET    | `/api/goals/{year}`                         | Get yearly reading goal            |
| POST   | `/api/goals/{year}`                         | Set yearly reading goal            |
| POST   | `/api/import/goodreads`                     | Import Goodreads CSV               |
| GET    | `/api/health`                               | Health check                       |

## License

This project is private and proprietary.
