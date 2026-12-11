# Event Management System (EMS)

A full-stack **Event Management System** built with **React 18**, **TypeScript**, **Vite**, **Tailwind CSS**, **Flask**, and a persistent **SQLite** relational database (`backend/events.db`).

---

## Architecture Overview

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | React 18, TypeScript, Vite 5, Tailwind CSS, Radix / Shadcn UI, Lucide Icons, Sonner |
| **Backend API** | Python Flask, Flask-CORS, Werkzeug Security (`PBKDF2` password hashing), HMAC-SHA256 Bearer Tokens |
| **Database** | SQLite (`backend/events.db`) with `PRAGMA foreign_keys = ON`, parameterized `?` queries, and transactional RSVP seat checks |

---

## SQLite Schema (`backend/schema.sql`)

- **`users`**: `id`, `full_name`, `email` (`UNIQUE COLLATE NOCASE`), `password_hash`, `role` (`admin` | `participant`), `organization`, `student_id`, `created_at`
- **`events`**: `id`, `title`, `description`, `category`, `venue`, `city`, `event_date`, `start_time`, `end_time`, `capacity` (`> 0`), `organizer_id` (`REFERENCES users(id) ON DELETE CASCADE`), `status` (`upcoming` | `ongoing` | `completed`), `registration_open`, `created_at`
- **`registrations`**: `id`, `event_id` (`REFERENCES events(id) ON DELETE CASCADE`), `user_id` (`REFERENCES users(id) ON DELETE CASCADE`), `pass_code` (`UNIQUE`), `status` (`confirmed` | `checked_in` | `cancelled`), `registered_at`, `UNIQUE(event_id, user_id)`

Initial data is seeded automatically by `db.init_db()` **only** when the `users` table is empty.

---

## Flask REST API Endpoints (`backend/app.py`)

| Method & Route | Auth | Description |
| :--- | :--- | :--- |
| `GET /api/health` | Public | Health check & SQLite connectivity status |
| `POST /api/auth/register` | Public | Register a new participant account and issue bearer token |
| `POST /api/auth/login` | Public | Authenticate by email or student ID and issue bearer token |
| `GET /api/auth/me` | Bearer | Fetch authenticated user profile |
| `PATCH /api/auth/profile` | Bearer | Update user profile details in SQLite |
| `GET /api/events` | Public | List events with live `registered_count` & `remaining_seats` (`search`, `category`, `status` filters) |
| `POST /api/events` | Admin | Create a new event |
| `PUT /api/events/<id>` | Admin | Update an existing event |
| `DELETE /api/events/<id>` | Admin | Delete an event and cascade its registrations |
| `POST /api/events/<id>/rsvp` | Bearer | Transactional seat check, duplicate guard, and unique `pass_code` issuance |
| `DELETE /api/events/<id>/rsvp` | Bearer | Cancel active registration and release seat |
| `GET /api/my-passes` | Bearer | List active digital passes for the authenticated user |
| `GET /api/events/<id>/roster` | Admin | Fetch attendee roster for an event |
| `PATCH /api/registrations/<id>/checkin` | Admin | Toggle or update registration status (`confirmed`, `checked_in`, `cancelled`) |
| `GET /api/metrics` | Public | Live SQLite aggregates: totals, occupancy %, category breakdown, and recent registrations |

---

## Seeded Login Credentials

| Role | Email / Identifier | Password | Capabilities |
| :--- | :--- | :--- | :--- |
| **Administrator** | `lucky775808@gmail.com` | `Admin@2026` | Publish/edit/delete events, view live metrics, manage rosters & check-ins, export CSV |
| **Participant** | `alex.rivera@university.edu` (`STU-2026-081`) | `Student@2026` | Browse & filter events, RSVP for digital passes, print/cancel passes |

---

## Running Locally

### 1. Start the Flask + SQLite Backend

From `Event_Management_System\Event_Management_System`:

```powershell
..\venv\Scripts\pip.exe install -r backend\requirements.txt
..\venv\Scripts\python.exe backend\app.py
```

The API server runs at `http://127.0.0.1:5000` and initializes `backend/events.db` automatically.

### 2. Start the React Frontend

In a second terminal from `Event_Management_System\Event_Management_System`:

```powershell
npm install
npm run dev
```

The React app runs at `http://localhost:8080` and connects to `http://127.0.0.1:5000/api` (override with `VITE_API_URL` if needed).

### 3. Production Build

```powershell
npm run build
```
