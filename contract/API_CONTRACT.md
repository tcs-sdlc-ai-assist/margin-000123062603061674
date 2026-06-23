# Margin — API Contract

> **This file is the single source of truth for the API surface.**
> Both the frontend (Vite + React) and backend (FastAPI + MongoDB) MUST conform to
> every path, shape, header, and convention defined here. Any deviation is a bug.

---

## Table of Contents

1. [Global Conventions](#1-global-conventions)
2. [Authentication (AUTH)](#2-authentication-auth)
3. [Book Search (BOOKS)](#3-book-search-books)
4. [Library Entries (LIBRARY)](#4-library-entries-library)
5. [Reading Sessions (SESSIONS)](#5-reading-sessions-sessions)
6. [Highlights & Quotes (HIGHLIGHTS)](#6-highlights--quotes-highlights)
7. [Shelves (SHELVES)](#7-shelves-shelves)
8. [Reading Goals (GOALS)](#8-reading-goals-goals)
9. [Statistics (STATS)](#9-statistics-stats)
10. [Reminders (REMINDERS)](#10-reminders-reminders)
11. [Year in Review (YEAR-IN-REVIEW)](#11-year-in-review-year-in-review)
12. [Goodreads Import (IMPORT)](#12-goodreads-import-import)
13. [Health Check (HEALTH)](#13-health-check-health)
14. [Data Types Reference](#14-data-types-reference)

---

## 1. Global Conventions

### 1.1 Base URL

| Context   | Env Variable     | Default Value              |
| --------- | ---------------- | -------------------------- |
| Frontend  | `VITE_API_URL`   | `http://localhost:8000`    |
| Backend   | (self)           | listens on port `8000`     |

All endpoint paths below are relative to the base URL.

### 1.2 Trailing Slashes

**No trailing slashes.** Every path is canonical without a trailing `/`.
The backend declares routes without trailing slashes; the frontend never appends one.

### 1.3 Authentication Header

All endpoints except those explicitly marked **Public** require:

```
Authorization: Bearer <access_token>
```

The token is a JWT signed with HS256 using a shared secret from the backend config
(`JWT_SECRET` env var). The frontend stores the token under the localStorage key
`authToken`.

### 1.4 Pagination Envelope

Every paginated list endpoint returns:

```jsonc
{
  "items": [],       // T[] — the page of results
  "total": 0,        // number — total matching records
  "page": 1,         // number — current 1-based page
  "page_size": 20    // number — items per page
}
```

**Defaults:** `page=1`, `page_size=20`.
**Maximum:** `page_size` MUST NOT exceed **50**. The backend rejects any request
with `page_size > 50` with `422 Unprocessable Entity`.

### 1.5 Error Envelope

All error responses use:

```jsonc
{
  "error": {
    "code": "ERROR_CODE",   // string — machine-readable
    "message": "Human-readable description"
  }
}
```

### 1.6 ID Format

All IDs (`id`, `entry_id`, `session_id`, `highlight_id`, `shelf_id`, `job_id`,
`user_id`) are **strings** — MongoDB ObjectId hex serialized (24-char lowercase hex).

### 1.7 Date & Time Format

All date and datetime values use **ISO 8601**:
- Dates: `YYYY-MM-DD` (e.g. `2024-06-15`)
- Datetimes: `YYYY-MM-DDTHH:mm:ssZ` (UTC, e.g. `2024-06-15T14:30:00Z`)

### 1.8 Content Type

All request and response bodies are `application/json` unless stated otherwise
(e.g. multipart for file upload).

### 1.9 CORS

The backend allows the frontend dev origin (`http://localhost:5173` for Vite)
via the `ALLOWED_ORIGINS` env var. Credentials are supported; explicit origins
are listed (no wildcard with credentials).

---

## 2. Authentication (AUTH)

**Prefix:** `/api/auth`
**All endpoints in this group are Public** (no Bearer token required).

### 2.1 POST /api/auth/register

Register a new user account.

**Request Body:**

```jsonc
{
  "email": "alice@example.com",    // string, RFC 5322, max 254 chars
  "password": "MySecretPass123"    // string, min 8 chars, ≥1 letter + ≥1 number
}
```

**Success Response — `201 Created`:**

```jsonc
{
  "id": "64f1b2c3d4e5f6a7b8c9d0e1",
  "email": "alice@example.com"
}
```

**Error Responses:**

| Status | Code              | When                          |
| ------ | ----------------- | ----------------------------- |
| 400    | `INVALID_INPUT`   | Email or password invalid     |
| 409    | `EMAIL_EXISTS`    | Email already registered      |

---

### 2.2 POST /api/auth/login

Authenticate and receive an access token.

**Request Body:**

```jsonc
{
  "email": "alice@example.com",
  "password": "MySecretPass123"
}
```

**Success Response — `200 OK`:**

```jsonc
{
  "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "token_type": "bearer"
}
```

**Error Responses:**

| Status | Code                  | When                              |
| ------ | --------------------- | --------------------------------- |
| 401    | `INVALID_CREDENTIALS` | Wrong email or password           |
| 429    | `RATE_LIMITED`        | Too many attempts (5/min per IP)  |

---

### 2.3 POST /api/auth/logout

Log out (server-side acknowledgement; client removes stored token).

**Request Headers:** `Authorization: Bearer <access_token>` (authenticated)

**Request Body:** _(empty or `{}`)_

**Success Response — `200 OK`:**

```jsonc
{
  "message": "Logged out successfully"
}
```

---

## 3. Book Search (BOOKS)

**Prefix:** `/api/books`
**Authenticated:** Yes

### 3.1 GET /api/books/search

Search for books via Open Library / Google Books (cache-first).

**Query Parameters:**

| Param    | Type   | Required | Description                                      |
| -------- | ------ | -------- | ------------------------------------------------ |
| `q`      | string | Yes      | Search query (title, author, ISBN)                |
| `source` | string | No       | `openlibrary` \| `googlebooks` (default: both)   |

**Success Response — `200 OK`:**

```jsonc
{
  "items": [
    {
      "book_id": "OL123M",
      "title": "The Art of Reading",
      "author": "Jane Doe",
      "page_count": 320,
      "cover_url": "https://covers.openlibrary.org/b/id/123-L.jpg",
      "source": "openlibrary",
      "genres": ["Fiction", "Literature"]
    }
  ]
}
```

> **Note:** This endpoint returns a bare `items` array (not paginated) because
> results come from external APIs with their own limits.

**Error Responses:**

| Status | Code              | When                          |
| ------ | ----------------- | ----------------------------- |
| 400    | `INVALID_INPUT`   | Missing or empty `q`          |
| 429    | `RATE_LIMITED`    | Too many searches (10/min)    |

---

## 4. Library Entries (LIBRARY)

**Prefix:** `/api/library`
**Authenticated:** Yes

### 4.1 POST /api/library

Add a book to the user's library.

**Request Body:**

```jsonc
{
  "book_id": "OL123M",            // string | null — external book ID
  "manual": {                      // required if book_id is null
    "title": "The Art of Reading",
    "author": "Jane Doe",
    "page_count": 320,
    "cover_url": "https://..."     // optional
  },
  "shelf": "Reading"              // string — shelf name
}
```

**Success Response — `201 Created`:**

```jsonc
{
  "entry": {
    "id": "60f7a1b2c3d4e5f6a7b8c9d0",
    "user_id": "64f1b2c3d4e5f6a7b8c9d0e1",
    "book_id": "OL123M",
    "title": "The Art of Reading",
    "author": "Jane Doe",
    "page_count": 320,
    "cover_url": "https://...",
    "shelf": "Reading",
    "rating": null,
    "note": null,
    "tags": [],
    "current_page": 0,
    "added_at": "2024-06-01T12:00:00Z",
    "updated_at": "2024-06-01T12:00:00Z"
  }
}
```

**Error Responses:**

| Status | Code              | When                                  |
| ------ | ----------------- | ------------------------------------- |
| 400    | `INVALID_INPUT`   | Missing required fields               |
| 404    | `SHELF_NOT_FOUND` | Shelf does not exist                  |
| 409    | `DUPLICATE_ENTRY` | Book already in library               |

---

### 4.2 GET /api/library

List the user's library entries (paginated, filterable).

**Query Parameters:**

| Param       | Type   | Required | Default | Description                        |
| ----------- | ------ | -------- | ------- | ---------------------------------- |
| `shelf`     | string | No       | —       | Filter by shelf name               |
| `tag`       | string | No       | —       | Filter by tag                      |
| `q`         | string | No       | —       | Search title/author                |
| `page`      | int    | No       | `1`     | Page number (1-based)              |
| `page_size` | int    | No       | `20`    | Items per page (max 50)            |

**Success Response — `200 OK`:**

```jsonc
{
  "items": [
    {
      "id": "60f7a1b2c3d4e5f6a7b8c9d0",
      "user_id": "64f1b2c3d4e5f6a7b8c9d0e1",
      "book_id": "OL123M",
      "title": "The Art of Reading",
      "author": "Jane Doe",
      "page_count": 320,
      "cover_url": "https://...",
      "shelf": "Reading",
      "rating": 4,
      "note": "Great book!",
      "tags": ["Fiction", "2024"],
      "current_page": 150,
      "added_at": "2024-06-01T12:00:00Z",
      "updated_at": "2024-06-15T10:00:00Z"
    }
  ],
  "total": 42,
  "page": 1,
  "page_size": 20
}
```

---

### 4.3 PATCH /api/library/{entry_id}

Update a library entry (shelf, rating, note, tags).

**Path Parameters:**

| Param      | Type   | Description          |
| ---------- | ------ | -------------------- |
| `entry_id` | string | Library entry ID     |

**Request Body (partial — include only fields to update):**

```jsonc
{
  "shelf": "Finished",
  "rating": 5,
  "note": "Loved the ending!",
  "tags": ["Fiction", "2024"],
  "current_page": 320
}
```

**Success Response — `200 OK`:**

```jsonc
{
  "entry": {
    "id": "60f7a1b2c3d4e5f6a7b8c9d0",
    "user_id": "64f1b2c3d4e5f6a7b8c9d0e1",
    "book_id": "OL123M",
    "title": "The Art of Reading",
    "author": "Jane Doe",
    "page_count": 320,
    "cover_url": "https://...",
    "shelf": "Finished",
    "rating": 5,
    "note": "Loved the ending!",
    "tags": ["Fiction", "2024"],
    "current_page": 320,
    "added_at": "2024-06-01T12:00:00Z",
    "updated_at": "2024-06-20T08:00:00Z"
  }
}
```

**Error Responses:**

| Status | Code              | When                          |
| ------ | ----------------- | ----------------------------- |
| 400    | `INVALID_INPUT`   | Invalid field values          |
| 404    | `NOT_FOUND`       | Entry does not exist          |

**Validation:**
- `rating`: integer 1–5 or `null`
- `tags`: max 10 items, each max 32 chars
- `current_page`: non-negative integer ≤ `page_count`

---

### 4.4 DELETE /api/library/{entry_id}

Remove a book from the library. Cascades to sessions and highlights.

**Path Parameters:**

| Param      | Type   | Description          |
| ---------- | ------ | -------------------- |
| `entry_id` | string | Library entry ID     |

**Success Response — `204 No Content`** _(empty body)_

**Error Responses:**

| Status | Code        | When                      |
| ------ | ----------- | ------------------------- |
| 404    | `NOT_FOUND` | Entry does not exist      |

---

## 5. Reading Sessions (SESSIONS)

**Prefix:** `/api/library/{entry_id}/sessions`
**Authenticated:** Yes

### 5.1 POST /api/library/{entry_id}/sessions

Log a reading session for a library entry.

**Path Parameters:**

| Param      | Type   | Description          |
| ---------- | ------ | -------------------- |
| `entry_id` | string | Library entry ID     |

**Request Body:**

```jsonc
{
  "date": "2024-06-15",           // string, ISO date
  "pages_read": 25,               // int, positive
  "minutes": 30,                  // int, positive
  "current_page": 175             // int, non-negative
}
```

**Success Response — `201 Created`:**

```jsonc
{
  "session": {
    "id": "60f8b1c2d3e4f5a6b7c8d9e0",
    "entry_id": "60f7a1b2c3d4e5f6a7b8c9d0",
    "date": "2024-06-15",
    "pages_read": 25,
    "minutes": 30,
    "current_page": 175,
    "created_at": "2024-06-15T14:30:00Z"
  }
}
```

**Error Responses:**

| Status | Code              | When                          |
| ------ | ----------------- | ----------------------------- |
| 400    | `INVALID_INPUT`   | Invalid field values          |
| 404    | `NOT_FOUND`       | Entry does not exist          |

---

### 5.2 GET /api/library/{entry_id}/sessions

List reading sessions for a library entry (paginated).

**Path Parameters:**

| Param      | Type   | Description          |
| ---------- | ------ | -------------------- |
| `entry_id` | string | Library entry ID     |

**Query Parameters:**

| Param       | Type | Required | Default | Description             |
| ----------- | ---- | -------- | ------- | ----------------------- |
| `page`      | int  | No       | `1`     | Page number (1-based)   |
| `page_size` | int  | No       | `20`    | Items per page (max 50) |

**Success Response — `200 OK`:**

```jsonc
{
  "items": [
    {
      "id": "60f8b1c2d3e4f5a6b7c8d9e0",
      "entry_id": "60f7a1b2c3d4e5f6a7b8c9d0",
      "date": "2024-06-15",
      "pages_read": 25,
      "minutes": 30,
      "current_page": 175,
      "created_at": "2024-06-15T14:30:00Z"
    }
  ],
  "total": 12,
  "page": 1,
  "page_size": 20
}
```

---

## 6. Highlights & Quotes (HIGHLIGHTS)

**Prefix:** `/api/library/{entry_id}/highlights`
**Authenticated:** Yes

### 6.1 POST /api/library/{entry_id}/highlights

Add a highlight or quote to a library entry.

**Path Parameters:**

| Param      | Type   | Description          |
| ---------- | ------ | -------------------- |
| `entry_id` | string | Library entry ID     |

**Request Body:**

```jsonc
{
  "text": "To read is to voyage through time.",   // string, non-empty, max 1000 chars
  "page": 42                                       // int | null, positive if present
}
```

**Success Response — `201 Created`:**

```jsonc
{
  "highlight": {
    "id": "60f9c2d3e4f5a6b7c8d9e0f1",
    "entry_id": "60f7a1b2c3d4e5f6a7b8c9d0",
    "text": "To read is to voyage through time.",
    "page": 42,
    "created_at": "2024-06-15T15:00:00Z",
    "updated_at": "2024-06-15T15:00:00Z"
  }
}
```

**Error Responses:**

| Status | Code              | When                          |
| ------ | ----------------- | ----------------------------- |
| 400    | `INVALID_INPUT`   | Empty text or text > 1000     |
| 404    | `NOT_FOUND`       | Entry does not exist          |

---

### 6.2 GET /api/library/{entry_id}/highlights

List highlights for a library entry (paginated).

**Path Parameters:**

| Param      | Type   | Description          |
| ---------- | ------ | -------------------- |
| `entry_id` | string | Library entry ID     |

**Query Parameters:**

| Param       | Type | Required | Default | Description             |
| ----------- | ---- | -------- | ------- | ----------------------- |
| `page`      | int  | No       | `1`     | Page number (1-based)   |
| `page_size` | int  | No       | `20`    | Items per page (max 50) |

**Success Response — `200 OK`:**

```jsonc
{
  "items": [
    {
      "id": "60f9c2d3e4f5a6b7c8d9e0f1",
      "entry_id": "60f7a1b2c3d4e5f6a7b8c9d0",
      "text": "To read is to voyage through time.",
      "page": 42,
      "created_at": "2024-06-15T15:00:00Z",
      "updated_at": "2024-06-15T15:00:00Z"
    }
  ],
  "total": 5,
  "page": 1,
  "page_size": 20
}
```

---

### 6.3 PATCH /api/library/{entry_id}/highlights/{highlight_id}

Edit a highlight.

**Path Parameters:**

| Param          | Type   | Description          |
| -------------- | ------ | -------------------- |
| `entry_id`     | string | Library entry ID     |
| `highlight_id` | string | Highlight ID         |

**Request Body (partial):**

```jsonc
{
  "text": "Updated quote text.",
  "page": 43
}
```

**Success Response — `200 OK`:**

```jsonc
{
  "highlight": {
    "id": "60f9c2d3e4f5a6b7c8d9e0f1",
    "entry_id": "60f7a1b2c3d4e5f6a7b8c9d0",
    "text": "Updated quote text.",
    "page": 43,
    "created_at": "2024-06-15T15:00:00Z",
    "updated_at": "2024-06-16T09:00:00Z"
  }
}
```

**Error Responses:**

| Status | Code              | When                          |
| ------ | ----------------- | ----------------------------- |
| 400    | `INVALID_INPUT`   | Invalid field values          |
| 404    | `NOT_FOUND`       | Entry or highlight not found  |

---

### 6.4 DELETE /api/library/{entry_id}/highlights/{highlight_id}

Delete a highlight.

**Path Parameters:**

| Param          | Type   | Description          |
| -------------- | ------ | -------------------- |
| `entry_id`     | string | Library entry ID     |
| `highlight_id` | string | Highlight ID         |

**Success Response — `204 No Content`** _(empty body)_

**Error Responses:**

| Status | Code        | When                              |
| ------ | ----------- | --------------------------------- |
| 404    | `NOT_FOUND` | Entry or highlight not found      |

---

## 7. Shelves (SHELVES)

**Prefix:** `/api/shelves`
**Authenticated:** Yes

Default shelves (`Want to Read`, `Reading`, `Finished`) are created automatically
per user and cannot be deleted or renamed.

### 7.1 GET /api/shelves

List all shelves for the authenticated user (default + custom).

**Success Response — `200 OK`:**

```jsonc
{
  "items": [
    {
      "id": "60fab1c2d3e4f5a6b7c8d9e0",
      "name": "Want to Read",
      "created_at": "2024-01-01T00:00:00Z"
    },
    {
      "id": "60fab1c2d3e4f5a6b7c8d9e1",
      "name": "Reading",
      "created_at": "2024-01-01T00:00:00Z"
    },
    {
      "id": "60fab1c2d3e4f5a6b7c8d9e2",
      "name": "Finished",
      "created_at": "2024-01-01T00:00:00Z"
    },
    {
      "id": "60fbb2c3d4e5f6a7b8c9d0e1",
      "name": "Favorites",
      "created_at": "2024-03-15T10:00:00Z"
    }
  ]
}
```

> **Note:** This endpoint returns a bare `items` array (not paginated) because
> the maximum shelf count is bounded (3 default + max 20 custom = 23).

---

### 7.2 POST /api/shelves

Create a custom shelf.

**Request Body:**

```jsonc
{
  "name": "Favorites"    // string, non-empty, max 64 chars
}
```

**Success Response — `201 Created`:**

```jsonc
{
  "shelf": {
    "id": "60fbb2c3d4e5f6a7b8c9d0e1",
    "name": "Favorites",
    "created_at": "2024-03-15T10:00:00Z"
  }
}
```

**Error Responses:**

| Status | Code                  | When                              |
| ------ | --------------------- | --------------------------------- |
| 400    | `INVALID_INPUT`       | Empty or too-long name            |
| 409    | `DUPLICATE_SHELF`     | Shelf name already exists         |

---

### 7.3 PATCH /api/shelves/{shelf_id}

Rename a custom shelf.

**Path Parameters:**

| Param      | Type   | Description      |
| ---------- | ------ | ---------------- |
| `shelf_id` | string | Shelf ID         |

**Request Body:**

```jsonc
{
  "name": "Top Picks"
}
```

**Success Response — `200 OK`:**

```jsonc
{
  "shelf": {
    "id": "60fbb2c3d4e5f6a7b8c9d0e1",
    "name": "Top Picks",
    "created_at": "2024-03-15T10:00:00Z"
  }
}
```

**Error Responses:**

| Status | Code                  | When                              |
| ------ | --------------------- | --------------------------------- |
| 400    | `INVALID_INPUT`       | Empty or too-long name            |
| 403    | `FORBIDDEN`           | Cannot rename default shelf       |
| 404    | `NOT_FOUND`           | Shelf does not exist              |
| 409    | `DUPLICATE_SHELF`     | Name already taken                |

---

### 7.4 DELETE /api/shelves/{shelf_id}

Delete a custom shelf. Books on this shelf are moved to `Want to Read`.

**Path Parameters:**

| Param      | Type   | Description      |
| ---------- | ------ | ---------------- |
| `shelf_id` | string | Shelf ID         |

**Success Response — `204 No Content`** _(empty body)_

**Error Responses:**

| Status | Code        | When                              |
| ------ | ----------- | --------------------------------- |
| 403    | `FORBIDDEN` | Cannot delete default shelf       |
| 404    | `NOT_FOUND` | Shelf does not exist              |

---

## 8. Reading Goals (GOALS)

**Prefix:** `/api/goals`
**Authenticated:** Yes

### 8.1 GET /api/goals/{year}

Get the user's reading goal and progress for a given year.

**Path Parameters:**

| Param  | Type | Description                  |
| ------ | ---- | ---------------------------- |
| `year` | int  | 4-digit year (e.g. `2024`)   |

**Success Response — `200 OK`:**

```jsonc
{
  "year": 2024,
  "goal_books": 20,
  "goal_pages": 5000,
  "books_completed": 8,
  "pages_read": 2100,
  "created_at": "2024-01-05T10:00:00Z",
  "updated_at": "2024-06-15T08:00:00Z"
}
```

**Error Responses:**

| Status | Code        | When                      |
| ------ | ----------- | ------------------------- |
| 404    | `NOT_FOUND` | No goal set for this year |

---

### 8.2 POST /api/goals/{year}

Create a reading goal for a year.

**Path Parameters:**

| Param  | Type | Description                  |
| ------ | ---- | ---------------------------- |
| `year` | int  | 4-digit year (e.g. `2024`)   |

**Request Body:**

```jsonc
{
  "goal_books": 25,    // int, positive
  "goal_pages": 6000   // int, positive
}
```

**Success Response — `201 Created`:**

```jsonc
{
  "goal": {
    "year": 2024,
    "goal_books": 25,
    "goal_pages": 6000,
    "books_completed": 0,
    "pages_read": 0,
    "created_at": "2024-01-05T10:00:00Z",
    "updated_at": "2024-01-05T10:00:00Z"
  }
}
```

**Error Responses:**

| Status | Code              | When                          |
| ------ | ----------------- | ----------------------------- |
| 400    | `INVALID_INPUT`   | Non-positive values           |
| 409    | `DUPLICATE_GOAL`  | Goal already exists for year  |

---

### 8.3 PATCH /api/goals/{year}

Update a reading goal (partial).

**Path Parameters:**

| Param  | Type | Description                  |
| ------ | ---- | ---------------------------- |
| `year` | int  | 4-digit year (e.g. `2024`)   |

**Request Body (partial):**

```jsonc
{
  "goal_books": 30
}
```

**Success Response — `200 OK`:**

```jsonc
{
  "goal": {
    "year": 2024,
    "goal_books": 30,
    "goal_pages": 6000,
    "books_completed": 8,
    "pages_read": 2100,
    "created_at": "2024-01-05T10:00:00Z",
    "updated_at": "2024-06-20T12:00:00Z"
  }
}
```

**Error Responses:**

| Status | Code              | When                          |
| ------ | ----------------- | ----------------------------- |
| 400    | `INVALID_INPUT`   | Non-positive values           |
| 404    | `NOT_FOUND`       | No goal set for this year     |

---

## 9. Statistics (STATS)

**Prefix:** `/api/stats`
**Authenticated:** Yes

### 9.1 GET /api/stats

Get aggregated reading statistics for the authenticated user.

**Query Parameters:**

| Param  | Type   | Required | Description                          |
| ------ | ------ | -------- | ------------------------------------ |
| `from` | string | No       | Start date (ISO `YYYY-MM-DD`)        |
| `to`   | string | No       | End date (ISO `YYYY-MM-DD`)          |

If omitted, returns all-time stats.

**Success Response — `200 OK`:**

```jsonc
{
  "books_read": 12,
  "pages_read": 3500,
  "sessions": 45,
  "genre_distribution": {
    "Fiction": 7,
    "Nonfiction": 5
  },
  "ratings_histogram": {
    "1": 0,
    "2": 1,
    "3": 2,
    "4": 6,
    "5": 4
  },
  "streak_heatmap": {
    "2024-01-01": 1,
    "2024-01-02": 1,
    "2024-01-03": 0
  }
}
```

> `genre_distribution`: genre name → book count.
> `ratings_histogram`: rating (1–5) → book count.
> `streak_heatmap`: date → number of sessions that day (0 = no session).

---

## 10. Reminders (REMINDERS)

**Prefix:** `/api/reminders`
**Authenticated:** Yes

Each user has at most **one** reminder configuration.

### 10.1 GET /api/reminders

Get the user's current reminder settings.

**Success Response — `200 OK`:**

```jsonc
{
  "reminder": {
    "enabled": true,
    "hour": 21,
    "method": "email",
    "created_at": "2024-02-01T10:00:00Z",
    "updated_at": "2024-06-10T08:00:00Z"
  }
}
```

Returns `null` for `reminder` if none configured:

```jsonc
{
  "reminder": null
}
```

---

### 10.2 POST /api/reminders

Create a daily reading reminder.

**Request Body:**

```jsonc
{
  "enabled": true,
  "hour": 20,          // int, 0–23
  "method": "email"    // "email" | "webpush"
}
```

**Success Response — `201 Created`:**

```jsonc
{
  "reminder": {
    "enabled": true,
    "hour": 20,
    "method": "email",
    "created_at": "2024-06-15T10:00:00Z",
    "updated_at": "2024-06-15T10:00:00Z"
  }
}
```

**Error Responses:**

| Status | Code                    | When                          |
| ------ | ----------------------- | ----------------------------- |
| 400    | `INVALID_INPUT`         | Invalid hour or method        |
| 409    | `REMINDER_EXISTS`       | Reminder already configured   |

---

### 10.3 PATCH /api/reminders

Update the user's reminder settings (partial).

**Request Body (partial):**

```jsonc
{
  "hour": 19
}
```

**Success Response — `200 OK`:**

```jsonc
{
  "reminder": {
    "enabled": true,
    "hour": 19,
    "method": "email",
    "created_at": "2024-06-15T10:00:00Z",
    "updated_at": "2024-06-16T08:00:00Z"
  }
}
```

**Error Responses:**

| Status | Code              | When                          |
| ------ | ----------------- | ----------------------------- |
| 400    | `INVALID_INPUT`   | Invalid hour or method        |
| 404    | `NOT_FOUND`       | No reminder configured        |

---

### 10.4 DELETE /api/reminders

Delete the user's reminder.

**Success Response — `204 No Content`** _(empty body)_

**Error Responses:**

| Status | Code        | When                      |
| ------ | ----------- | ------------------------- |
| 404    | `NOT_FOUND` | No reminder configured    |

---

## 11. Year in Review (YEAR-IN-REVIEW)

**Prefix:** `/api/year-in-review`
**Authenticated:** Yes

### 11.1 GET /api/year-in-review/{year}

Get a summary of the user's reading year.

**Path Parameters:**

| Param  | Type | Description                  |
| ------ | ---- | ---------------------------- |
| `year` | int  | 4-digit year (e.g. `2024`)   |

**Success Response — `200 OK`:**

```jsonc
{
  "summary": {
    "year": 2024,
    "books_read": 12,
    "pages_read": 3500,
    "top_genres": ["Fiction", "Science"],
    "longest_book": {
      "title": "War and Peace",
      "pages": 1225
    },
    "favorite_quote": "So it goes.",
    "streak": 21,
    "sessions_count": 45,
    "average_rating": 4.2
  }
}
```

**Error Responses:**

| Status | Code        | When                          |
| ------ | ----------- | ----------------------------- |
| 404    | `NOT_FOUND` | No data for this year         |

---

## 12. Goodreads Import (IMPORT)

**Prefix:** `/api/import`
**Authenticated:** Yes

### 12.1 POST /api/import/goodreads

Upload a Goodreads CSV export for import. The import runs asynchronously.

**Request:** `Content-Type: multipart/form-data`

| Field  | Type | Description                          |
| ------ | ---- | ------------------------------------ |
| `file` | file | Goodreads CSV export (max 10 MB)     |

**Success Response — `202 Accepted`:**

```jsonc
{
  "job_id": "64f1b2c3d4e5f6a7b8c9d0e1",
  "status": "processing"
}
```

**Error Responses:**

| Status | Code              | When                          |
| ------ | ----------------- | ----------------------------- |
| 400    | `INVALID_FILE`    | Not a valid CSV               |
| 413    | `FILE_TOO_LARGE`  | Exceeds 10 MB                 |

---

### 12.2 GET /api/import/goodreads/{job_id}

Check the status of an import job.

**Path Parameters:**

| Param    | Type   | Description      |
| -------- | ------ | ---------------- |
| `job_id` | string | Import job ID    |

**Success Response — `200 OK`:**

```jsonc
{
  "job_id": "64f1b2c3d4e5f6a7b8c9d0e1",
  "status": "completed",
  "progress": {
    "total_rows": 120,
    "success_count": 115,
    "error_count": 5
  }
}
```

**Possible `status` values:** `processing`, `completed`, `failed`

**Error Responses:**

| Status | Code        | When                      |
| ------ | ----------- | ------------------------- |
| 404    | `NOT_FOUND` | Job does not exist        |

---

## 13. Health Check (HEALTH)

**Public** — no authentication required.

### 13.1 GET /api/health

**Success Response — `200 OK`:**

```jsonc
{
  "status": "ok"
}
```

---

## 14. Data Types Reference

### 14.1 Library Entry

```jsonc
{
  "id": "string",              // MongoDB ObjectId
  "user_id": "string",         // MongoDB ObjectId
  "book_id": "string",         // external ID or manual hash
  "title": "string",
  "author": "string",
  "page_count": 0,             // int
  "cover_url": "string|null",
  "shelf": "string",
  "rating": null,              // int 1–5 | null
  "note": "string|null",
  "tags": [],                  // string[], max 10 items
  "current_page": 0,           // int
  "added_at": "datetime",      // ISO 8601
  "updated_at": "datetime"     // ISO 8601
}
```

### 14.2 Reading Session

```jsonc
{
  "id": "string",
  "entry_id": "string",
  "date": "string",            // ISO date YYYY-MM-DD
  "pages_read": 0,             // int, positive
  "minutes": 0,                // int, positive
  "current_page": 0,           // int, non-negative
  "created_at": "datetime"     // ISO 8601
}
```

### 14.3 Highlight

```jsonc
{
  "id": "string",
  "entry_id": "string",
  "text": "string",            // max 1000 chars
  "page": null,                // int | null
  "created_at": "datetime",
  "updated_at": "datetime"
}
```

### 14.4 Shelf

```jsonc
{
  "id": "string",
  "name": "string",            // max 64 chars
  "created_at": "datetime"
}
```

### 14.5 Goal

```jsonc
{
  "year": 2024,                // int
  "goal_books": 0,             // int, positive
  "goal_pages": 0,             // int, positive
  "books_completed": 0,        // int (computed)
  "pages_read": 0,             // int (computed)
  "created_at": "datetime",
  "updated_at": "datetime"
}
```

### 14.6 Reminder

```jsonc
{
  "enabled": true,             // bool
  "hour": 21,                  // int, 0–23
  "method": "email",           // "email" | "webpush"
  "created_at": "datetime",
  "updated_at": "datetime"
}
```

### 14.7 Import Job

```jsonc
{
  "job_id": "string",
  "status": "string",          // "processing" | "completed" | "failed"
  "progress": {
    "total_rows": 0,
    "success_count": 0,
    "error_count": 0
  }
}
```

### 14.8 Book Search Result

```jsonc
{
  "book_id": "string",
  "title": "string",
  "author": "string",
  "page_count": 0,
  "cover_url": "string|null",
  "source": "string",          // "openlibrary" | "googlebooks" | "manual"
  "genres": []                 // string[]
}
```

### 14.9 Year-in-Review Summary

```jsonc
{
  "year": 2024,
  "books_read": 0,
  "pages_read": 0,
  "top_genres": [],
  "longest_book": {
    "title": "string",
    "pages": 0
  },
  "favorite_quote": "string|null",
  "streak": 0,
  "sessions_count": 0,
  "average_rating": 0.0
}
```

### 14.10 Stats

```jsonc
{
  "books_read": 0,
  "pages_read": 0,
  "sessions": 0,
  "genre_distribution": {},    // { [genre: string]: number }
  "ratings_histogram": {},     // { [rating: string]: number }
  "streak_heatmap": {}         // { [date: string]: number }
}
```

---

## Endpoint Summary Table

| Method | Path                                                | Auth | Status Codes        |
| ------ | --------------------------------------------------- | ---- | ------------------- |
| POST   | `/api/auth/register`                                | No   | 201, 400, 409       |
| POST   | `/api/auth/login`                                   | No   | 200, 401, 429       |
| POST   | `/api/auth/logout`                                  | Yes  | 200                 |
| GET    | `/api/books/search`                                 | Yes  | 200, 400, 429       |
| POST   | `/api/library`                                      | Yes  | 201, 400, 404, 409  |
| GET    | `/api/library`                                      | Yes  | 200                 |
| PATCH  | `/api/library/{entry_id}`                           | Yes  | 200, 400, 404       |
| DELETE | `/api/library/{entry_id}`                           | Yes  | 204, 404            |
| POST   | `/api/library/{entry_id}/sessions`                  | Yes  | 201, 400, 404       |
| GET    | `/api/library/{entry_id}/sessions`                  | Yes  | 200                 |
| POST   | `/api/library/{entry_id}/highlights`                | Yes  | 201, 400, 404       |
| GET    | `/api/library/{entry_id}/highlights`                | Yes  | 200                 |
| PATCH  | `/api/library/{entry_id}/highlights/{highlight_id}` | Yes  | 200, 400, 404       |
| DELETE | `/api/library/{entry_id}/highlights/{highlight_id}` | Yes  | 204, 404            |
| GET    | `/api/shelves`                                      | Yes  | 200                 |
| POST   | `/api/shelves`                                      | Yes  | 201, 400, 409       |
| PATCH  | `/api/shelves/{shelf_id}`                           | Yes  | 200, 400, 403, 404, 409 |
| DELETE | `/api/shelves/{shelf_id}`                           | Yes  | 204, 403, 404       |
| GET    | `/api/goals/{year}`                                 | Yes  | 200, 404            |
| POST   | `/api/goals/{year}`                                 | Yes  | 201, 400, 409       |
| PATCH  | `/api/goals/{year}`                                 | Yes  | 200, 400, 404       |
| GET    | `/api/stats`                                        | Yes  | 200                 |
| GET    | `/api/reminders`                                    | Yes  | 200                 |
| POST   | `/api/reminders`                                    | Yes  | 201, 400, 409       |
| PATCH  | `/api/reminders`                                    | Yes  | 200, 400, 404       |
| DELETE | `/api/reminders`                                    | Yes  | 204, 404            |
| GET    | `/api/year-in-review/{year}`                        | Yes  | 200, 404            |
| POST   | `/api/import/goodreads`                             | Yes  | 202, 400, 413       |
| GET    | `/api/import/goodreads/{job_id}`                    | Yes  | 200, 404            |
| GET    | `/api/health`                                       | No   | 200                 |
