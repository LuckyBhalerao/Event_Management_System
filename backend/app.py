from __future__ import annotations

import base64
import hashlib
import hmac
import json
import os
import secrets
import sqlite3
import time
from functools import wraps
from typing import Any, Callable

from flask import Flask, g, jsonify, request
from flask_cors import CORS
from werkzeug.security import check_password_hash, generate_password_hash

from db import get_connection, init_db, utc_now_iso

app = Flask(__name__)
app.config["SECRET_KEY"] = os.environ.get("EMS_SECRET_KEY", "ems-sqlite-flask-secret-2026")
CORS(app, resources={r"/api/*": {"origins": "*"}})

TOKEN_TTL_SECONDS = 60 * 60 * 24 * 7  # 7 days

# Initialize database and seed if empty on startup
init_db()


# ---------------------------------------------------------------------------
# Token Helpers (HMAC-SHA256 stateless bearer tokens)
# ---------------------------------------------------------------------------

def _b64url_encode(data: bytes) -> str:
    return base64.urlsafe_b64encode(data).rstrip(b"=").decode("ascii")


def _b64url_decode(data: str) -> bytes:
    padding = "=" * (-len(data) % 4)
    return base64.urlsafe_b64decode(data + padding)


def create_token(user_id: int, role: str) -> str:
    payload = {
        "uid": user_id,
        "role": role,
        "exp": int(time.time()) + TOKEN_TTL_SECONDS,
    }
    payload_b64 = _b64url_encode(json.dumps(payload, separators=(",", ":")).encode("utf-8"))
    sig = hmac.new(
        app.config["SECRET_KEY"].encode("utf-8"),
        payload_b64.encode("ascii"),
        hashlib.sha256,
    ).digest()
    return f"{payload_b64}.{_b64url_encode(sig)}"


def verify_token(token: str) -> dict[str, Any] | None:
    try:
        payload_b64, sig_b64 = token.split(".", 1)
        expected_sig = hmac.new(
            app.config["SECRET_KEY"].encode("utf-8"),
            payload_b64.encode("ascii"),
            hashlib.sha256,
        ).digest()
        provided_sig = _b64url_decode(sig_b64)
        if not hmac.compare_digest(expected_sig, provided_sig):
            return None
        payload = json.loads(_b64url_decode(payload_b64).decode("utf-8"))
        if int(payload.get("exp", 0)) < int(time.time()):
            return None
        return payload
    except Exception:
        return None


def _extract_bearer_token() -> str | None:
    auth_header = request.headers.get("Authorization", "")
    if auth_header.startswith("Bearer "):
        return auth_header[7:].strip()
    return None


def _serialize_user(row: sqlite3.Row) -> dict[str, Any]:
    return {
        "id": row["id"],
        "full_name": row["full_name"],
        "email": row["email"],
        "role": row["role"],
        "organization": row["organization"],
        "student_id": row["student_id"],
        "created_at": row["created_at"],
    }


def _serialize_event(row: sqlite3.Row) -> dict[str, Any]:
    capacity = int(row["capacity"])
    registered_count = int(row["registered_count"])
    remaining_seats = max(0, capacity - registered_count)
    return {
        "id": row["id"],
        "title": row["title"],
        "description": row["description"],
        "category": row["category"],
        "venue": row["venue"],
        "city": row["city"],
        "event_date": row["event_date"],
        "start_time": row["start_time"],
        "end_time": row["end_time"],
        "capacity": capacity,
        "registered_count": registered_count,
        "remaining_seats": remaining_seats,
        "organizer_id": row["organizer_id"],
        "organizer_name": row["organizer_name"],
        "status": row["status"],
        "registration_open": bool(row["registration_open"]),
        "created_at": row["created_at"],
    }


def _load_optional_user() -> dict[str, Any] | None:
    token = _extract_bearer_token()
    if not token:
        return None
    payload = verify_token(token)
    if not payload:
        return None
    with get_connection() as conn:
        user = conn.execute(
            "SELECT id, full_name, email, role, organization, student_id, created_at FROM users WHERE id = ?",
            (payload["uid"],),
        ).fetchone()
    return _serialize_user(user) if user else None


def require_auth(fn: Callable[..., Any]) -> Callable[..., Any]:
    @wraps(fn)
    def wrapper(*args: Any, **kwargs: Any) -> Any:
        user = _load_optional_user()
        if not user:
            return jsonify({"error": "Authentication required."}), 401
        g.current_user = user
        return fn(*args, **kwargs)

    return wrapper


def require_admin(fn: Callable[..., Any]) -> Callable[..., Any]:
    @wraps(fn)
    @require_auth
    def wrapper(*args: Any, **kwargs: Any) -> Any:
        if g.current_user["role"] != "admin":
            return jsonify({"error": "Administrator privileges required."}), 403
        return fn(*args, **kwargs)

    return wrapper


# ---------------------------------------------------------------------------
# Health & Auth Endpoints
# ---------------------------------------------------------------------------

@app.get("/api/health")
def health_check():
    try:
        with get_connection() as conn:
            ev_count = conn.execute("SELECT COUNT(*) AS cnt FROM events").fetchone()["cnt"]
            user_count = conn.execute("SELECT COUNT(*) AS cnt FROM users").fetchone()["cnt"]
        return jsonify({
            "status": "ok",
            "database": "connected",
            "events_count": ev_count,
            "users_count": user_count,
        }), 200
    except Exception as exc:
        return jsonify({"status": "error", "error": str(exc)}), 500


@app.post("/api/auth/register")
def register():
    data = request.get_json(silent=True) or {}
    full_name = str(data.get("full_name", "")).strip()
    email = str(data.get("email", "")).strip()
    password = str(data.get("password", ""))
    organization = str(data.get("organization", "")).strip() or None
    student_id = str(data.get("student_id", "")).strip() or None

    if not full_name or not email or not password:
        return jsonify({"error": "full_name, email, and password are required."}), 400
    if len(password) < 4:
        return jsonify({"error": "Password must be at least 4 characters long."}), 400

    now = utc_now_iso()
    password_hash = generate_password_hash(password)

    try:
        with get_connection() as conn:
            existing = conn.execute(
                "SELECT id FROM users WHERE email = ?",
                (email,),
            ).fetchone()
            if existing:
                return jsonify({"error": "An account with this email already exists."}), 409

            if student_id:
                existing_sid = conn.execute(
                    "SELECT id FROM users WHERE LOWER(student_id) = LOWER(?)",
                    (student_id,),
                ).fetchone()
                if existing_sid:
                    return jsonify({"error": "An account with this Student ID already exists."}), 409

            cur = conn.execute(
                """
                INSERT INTO users (full_name, email, password_hash, role, organization, student_id, created_at)
                VALUES (?, ?, ?, 'participant', ?, ?, ?)
                """,
                (full_name, email, password_hash, organization, student_id, now),
            )
            user_id = cur.lastrowid
            row = conn.execute(
                "SELECT id, full_name, email, role, organization, student_id, created_at FROM users WHERE id = ?",
                (user_id,),
            ).fetchone()
            conn.commit()
    except sqlite3.IntegrityError:
        return jsonify({"error": "An account with this email already exists."}), 409

    user = _serialize_user(row)
    token = create_token(user["id"], user["role"])
    return jsonify({"token": token, "user": user}), 201


@app.post("/api/auth/login")
def login():
    data = request.get_json(silent=True) or {}
    identifier = str(data.get("email") or data.get("identifier") or "").strip()
    password = str(data.get("password", ""))

    if not identifier or not password:
        return jsonify({"error": "Email/identifier and password are required."}), 400

    with get_connection() as conn:
        row = conn.execute(
            """
            SELECT id, full_name, email, password_hash, role, organization, student_id, created_at
            FROM users
            WHERE email = ? OR LOWER(COALESCE(student_id, '')) = LOWER(?)
            """,
            (identifier, identifier),
        ).fetchone()

    if not row or not check_password_hash(row["password_hash"], password):
        return jsonify({"error": "Invalid email or password."}), 401

    user = _serialize_user(row)
    token = create_token(user["id"], user["role"])
    return jsonify({"token": token, "user": user}), 200


@app.get("/api/auth/me")
@require_auth
def get_me():
    return jsonify({"user": g.current_user}), 200


@app.patch("/api/auth/profile")
@require_auth
def update_profile():
    data = request.get_json(silent=True) or {}
    full_name = str(data.get("full_name", g.current_user["full_name"])).strip()
    organization = str(data.get("organization", g.current_user.get("organization") or "")).strip() or None
    student_id = str(data.get("student_id", g.current_user.get("student_id") or "")).strip() or None

    if not full_name:
        return jsonify({"error": "full_name cannot be empty."}), 400

    with get_connection() as conn:
        conn.execute(
            """
            UPDATE users
            SET full_name = ?, organization = ?, student_id = ?
            WHERE id = ?
            """,
            (full_name, organization, student_id, g.current_user["id"]),
        )
        row = conn.execute(
            "SELECT id, full_name, email, role, organization, student_id, created_at FROM users WHERE id = ?",
            (g.current_user["id"],),
        ).fetchone()
        conn.commit()

    return jsonify({"user": _serialize_user(row)}), 200


# ---------------------------------------------------------------------------
# Events Endpoints
# ---------------------------------------------------------------------------

def _fetch_event_by_id(conn: sqlite3.Connection, event_id: int) -> sqlite3.Row | None:
    return conn.execute(
        """
        SELECT
            e.*,
            u.full_name AS organizer_name,
            COALESCE(SUM(CASE WHEN r.status != 'cancelled' THEN 1 ELSE 0 END), 0) AS registered_count
        FROM events e
        JOIN users u ON u.id = e.organizer_id
        LEFT JOIN registrations r ON r.event_id = e.id
        WHERE e.id = ?
        GROUP BY e.id
        """,
        (event_id,),
    ).fetchone()


@app.get("/api/events")
def list_events():
    search = request.args.get("search", "").strip()
    category = request.args.get("category", "").strip()
    status = request.args.get("status", "").strip()

    where_clauses: list[str] = []
    params: list[Any] = []

    if search:
        like_term = f"%{search}%"
        where_clauses.append(
            "(e.title LIKE ? OR e.description LIKE ? OR e.venue LIKE ? OR e.city LIKE ? OR e.category LIKE ? OR u.full_name LIKE ?)"
        )
        params.extend([like_term] * 6)

    if category and category.lower() != "all":
        where_clauses.append("LOWER(e.category) = LOWER(?)")
        params.append(category)

    if status and status.lower() != "all":
        where_clauses.append("LOWER(e.status) = LOWER(?)")
        params.append(status)

    where_sql = ("WHERE " + " AND ".join(where_clauses)) if where_clauses else ""

    query = f"""
        SELECT
            e.*,
            u.full_name AS organizer_name,
            COALESCE(SUM(CASE WHEN r.status != 'cancelled' THEN 1 ELSE 0 END), 0) AS registered_count
        FROM events e
        JOIN users u ON u.id = e.organizer_id
        LEFT JOIN registrations r ON r.event_id = e.id
        {where_sql}
        GROUP BY e.id
        ORDER BY e.event_date ASC, e.start_time ASC, e.id DESC
    """

    with get_connection() as conn:
        rows = conn.execute(query, params).fetchall()

    return jsonify({"events": [_serialize_event(r) for r in rows]}), 200


@app.post("/api/events")
@require_admin
def create_event():
    data = request.get_json(silent=True) or {}
    title = str(data.get("title", "")).strip()
    description = str(data.get("description", "")).strip()
    category = str(data.get("category", "")).strip()
    venue = str(data.get("venue", "")).strip()
    city = str(data.get("city", "")).strip() or "Campus"
    event_date = str(data.get("event_date", "")).strip()
    start_time = str(data.get("start_time", "")).strip()
    end_time = str(data.get("end_time", "")).strip()
    status = str(data.get("status", "upcoming")).strip().lower()
    registration_open = 1 if data.get("registration_open", True) else 0

    try:
        capacity = int(data.get("capacity", 0))
    except (TypeError, ValueError):
        return jsonify({"error": "capacity must be a positive integer."}), 400

    if not all([title, description, category, venue, event_date, start_time, end_time]):
        return jsonify({
            "error": "title, description, category, venue, event_date, start_time, and end_time are required."
        }), 400

    if capacity <= 0:
        return jsonify({"error": "capacity must be greater than 0."}), 400

    if status not in ("upcoming", "ongoing", "completed"):
        return jsonify({"error": "status must be 'upcoming', 'ongoing', or 'completed'."}), 400

    now = utc_now_iso()
    with get_connection() as conn:
        cur = conn.execute(
            """
            INSERT INTO events (
                title, description, category, venue, city,
                event_date, start_time, end_time, capacity,
                organizer_id, status, registration_open, created_at
            )
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            """,
            (
                title,
                description,
                category,
                venue,
                city,
                event_date,
                start_time,
                end_time,
                capacity,
                g.current_user["id"],
                status,
                registration_open,
                now,
            ),
        )
        event_id = cur.lastrowid
        row = _fetch_event_by_id(conn, event_id)
        conn.commit()

    return jsonify({"event": _serialize_event(row)}), 201


@app.put("/api/events/<int:event_id>")
@require_admin
def update_event(event_id: int):
    data = request.get_json(silent=True) or {}

    with get_connection() as conn:
        existing = conn.execute("SELECT * FROM events WHERE id = ?", (event_id,)).fetchone()
        if not existing:
            return jsonify({"error": "Event not found."}), 404

        title = str(data.get("title", existing["title"])).strip()
        description = str(data.get("description", existing["description"])).strip()
        category = str(data.get("category", existing["category"])).strip()
        venue = str(data.get("venue", existing["venue"])).strip()
        city = str(data.get("city", existing["city"])).strip()
        event_date = str(data.get("event_date", existing["event_date"])).strip()
        start_time = str(data.get("start_time", existing["start_time"])).strip()
        end_time = str(data.get("end_time", existing["end_time"])).strip()
        status = str(data.get("status", existing["status"])).strip().lower()
        registration_open = (
            1 if data["registration_open"] else 0
            if "registration_open" in data
            else existing["registration_open"]
        )

        try:
            capacity = int(data.get("capacity", existing["capacity"]))
        except (TypeError, ValueError):
            return jsonify({"error": "capacity must be a positive integer."}), 400

        if not all([title, description, category, venue, city, event_date, start_time, end_time]):
            return jsonify({"error": "Event fields cannot be empty."}), 400
        if capacity <= 0:
            return jsonify({"error": "capacity must be greater than 0."}), 400
        if status not in ("upcoming", "ongoing", "completed"):
            return jsonify({"error": "status must be 'upcoming', 'ongoing', or 'completed'."}), 400

        conn.execute(
            """
            UPDATE events
            SET title = ?, description = ?, category = ?, venue = ?, city = ?,
                event_date = ?, start_time = ?, end_time = ?, capacity = ?,
                status = ?, registration_open = ?
            WHERE id = ?
            """,
            (
                title,
                description,
                category,
                venue,
                city,
                event_date,
                start_time,
                end_time,
                capacity,
                status,
                registration_open,
                event_id,
            ),
        )
        row = _fetch_event_by_id(conn, event_id)
        conn.commit()

    return jsonify({"event": _serialize_event(row)}), 200


@app.delete("/api/events/<int:event_id>")
@require_admin
def delete_event(event_id: int):
    with get_connection() as conn:
        existing = conn.execute("SELECT id, title FROM events WHERE id = ?", (event_id,)).fetchone()
        if not existing:
            return jsonify({"error": "Event not found."}), 404
        conn.execute("DELETE FROM events WHERE id = ?", (event_id,))
        conn.commit()
    return jsonify({"deleted": True, "id": event_id, "title": existing["title"]}), 200


# ---------------------------------------------------------------------------
# RSVP & Passes Endpoints
# ---------------------------------------------------------------------------

def _generate_pass_code(conn: sqlite3.Connection) -> str:
    for _ in range(10):
        code = f"EMS-{secrets.randbelow(900000) + 100000}"
        exists = conn.execute("SELECT 1 FROM registrations WHERE pass_code = ?", (code,)).fetchone()
        if not exists:
            return code
    return f"EMS-{secrets.token_hex(4).upper()}"


@app.post("/api/events/<int:event_id>/rsvp")
@require_auth
def rsvp_event(event_id: int):
    user_id = g.current_user["id"]
    now = utc_now_iso()

    conn = get_connection()
    try:
        conn.execute("BEGIN IMMEDIATE")

        event_row = conn.execute("SELECT * FROM events WHERE id = ?", (event_id,)).fetchone()
        if not event_row:
            conn.rollback()
            return jsonify({"error": "Event not found."}), 404

        if event_row["status"] == "completed" or not event_row["registration_open"]:
            conn.rollback()
            return jsonify({"error": "Registrations are closed for this event."}), 400

        existing_reg = conn.execute(
            "SELECT * FROM registrations WHERE event_id = ? AND user_id = ?",
            (event_id, user_id),
        ).fetchone()

        if existing_reg and existing_reg["status"] != "cancelled":
            conn.rollback()
            return jsonify({"error": "You already have an active registration for this event."}), 409

        active_count = conn.execute(
            "SELECT COUNT(*) AS cnt FROM registrations WHERE event_id = ? AND status != 'cancelled'",
            (event_id,),
        ).fetchone()["cnt"]

        if active_count >= int(event_row["capacity"]):
            conn.rollback()
            return jsonify({"error": "This event has reached full capacity."}), 409

        pass_code = _generate_pass_code(conn)

        if existing_reg and existing_reg["status"] == "cancelled":
            conn.execute(
                """
                UPDATE registrations
                SET pass_code = ?, status = 'confirmed', registered_at = ?
                WHERE id = ?
                """,
                (pass_code, now, existing_reg["id"]),
            )
            reg_id = existing_reg["id"]
        else:
            cur = conn.execute(
                """
                INSERT INTO registrations (event_id, user_id, pass_code, status, registered_at)
                VALUES (?, ?, ?, 'confirmed', ?)
                """,
                (event_id, user_id, pass_code, now),
            )
            reg_id = cur.lastrowid

        reg_row = conn.execute("SELECT * FROM registrations WHERE id = ?", (reg_id,)).fetchone()
        updated_event = _fetch_event_by_id(conn, event_id)
        conn.commit()
    except Exception:
        conn.rollback()
        raise
    finally:
        conn.close()

    return jsonify({
        "registration": {
            "id": reg_row["id"],
            "event_id": reg_row["event_id"],
            "user_id": reg_row["user_id"],
            "pass_code": reg_row["pass_code"],
            "status": reg_row["status"],
            "registered_at": reg_row["registered_at"],
        },
        "event": _serialize_event(updated_event),
    }), 201


@app.delete("/api/events/<int:event_id>/rsvp")
@require_auth
def cancel_rsvp(event_id: int):
    user_id = g.current_user["id"]

    with get_connection() as conn:
        reg = conn.execute(
            "SELECT id, status FROM registrations WHERE event_id = ? AND user_id = ?",
            (event_id, user_id),
        ).fetchone()
        if not reg or reg["status"] == "cancelled":
            return jsonify({"error": "No active registration found for this event."}), 404

        conn.execute(
            "UPDATE registrations SET status = 'cancelled' WHERE id = ?",
            (reg["id"],),
        )
        conn.commit()

    return jsonify({"cancelled": True, "event_id": event_id}), 200


@app.get("/api/my-passes")
@require_auth
def my_passes():
    with get_connection() as conn:
        rows = conn.execute(
            """
            SELECT
                r.id AS registration_id,
                r.event_id,
                r.user_id,
                r.pass_code,
                r.status AS registration_status,
                r.registered_at,
                e.title AS event_title,
                e.category,
                e.venue,
                e.city,
                e.event_date,
                e.start_time,
                e.end_time,
                e.status AS event_status,
                org.full_name AS organizer_name,
                u.full_name AS attendee_name,
                u.email AS attendee_email,
                u.student_id AS student_id
            FROM registrations r
            JOIN events e ON e.id = r.event_id
            JOIN users org ON org.id = e.organizer_id
            JOIN users u ON u.id = r.user_id
            WHERE r.user_id = ? AND r.status != 'cancelled'
            ORDER BY e.event_date ASC, r.registered_at DESC
            """,
            (g.current_user["id"],),
        ).fetchall()

    passes = [
        {
            "id": r["registration_id"],
            "event_id": r["event_id"],
            "user_id": r["user_id"],
            "pass_code": r["pass_code"],
            "status": r["registration_status"],
            "registered_at": r["registered_at"],
            "event_title": r["event_title"],
            "category": r["category"],
            "venue": r["venue"],
            "city": r["city"],
            "event_date": r["event_date"],
            "start_time": r["start_time"],
            "end_time": r["end_time"],
            "event_status": r["event_status"],
            "organizer_name": r["organizer_name"],
            "attendee_name": r["attendee_name"],
            "attendee_email": r["attendee_email"],
            "student_id": r["student_id"],
        }
        for r in rows
    ]
    return jsonify({"passes": passes}), 200


# ---------------------------------------------------------------------------
# Organizer Roster & Check-In Endpoints
# ---------------------------------------------------------------------------

@app.get("/api/events/<int:event_id>/roster")
@require_admin
def get_event_roster(event_id: int):
    with get_connection() as conn:
        event_row = _fetch_event_by_id(conn, event_id)
        if not event_row:
            return jsonify({"error": "Event not found."}), 404

        rows = conn.execute(
            """
            SELECT
                r.id,
                r.event_id,
                r.user_id,
                r.pass_code,
                r.status,
                r.registered_at,
                u.full_name,
                u.email,
                u.organization,
                u.student_id,
                e.title AS event_title
            FROM registrations r
            JOIN users u ON u.id = r.user_id
            JOIN events e ON e.id = r.event_id
            WHERE r.event_id = ? AND r.status != 'cancelled'
            ORDER BY r.registered_at DESC
            """,
            (event_id,),
        ).fetchall()

    roster = [
        {
            "id": r["id"],
            "event_id": r["event_id"],
            "user_id": r["user_id"],
            "pass_code": r["pass_code"],
            "status": r["status"],
            "registered_at": r["registered_at"],
            "full_name": r["full_name"],
            "email": r["email"],
            "organization": r["organization"],
            "student_id": r["student_id"],
            "event_title": r["event_title"],
        }
        for r in rows
    ]
    return jsonify({"event": _serialize_event(event_row), "roster": roster}), 200


@app.patch("/api/registrations/<int:reg_id>/checkin")
@require_admin
def update_checkin(reg_id: int):
    data = request.get_json(silent=True) or {}
    requested_status = data.get("status")

    with get_connection() as conn:
        reg = conn.execute("SELECT * FROM registrations WHERE id = ?", (reg_id,)).fetchone()
        if not reg:
            return jsonify({"error": "Registration not found."}), 404

        if requested_status is not None:
            if requested_status not in ("confirmed", "checked_in", "cancelled"):
                return jsonify({"error": "Invalid status. Use 'confirmed', 'checked_in', or 'cancelled'."}), 400
            new_status = requested_status
        else:
            if reg["status"] == "cancelled":
                return jsonify({"error": "Cannot toggle check-in on a cancelled registration."}), 400
            new_status = "confirmed" if reg["status"] == "checked_in" else "checked_in"

        conn.execute(
            "UPDATE registrations SET status = ? WHERE id = ?",
            (new_status, reg_id),
        )
        updated = conn.execute(
            """
            SELECT
                r.id, r.event_id, r.user_id, r.pass_code, r.status, r.registered_at,
                u.full_name, u.email, u.organization, u.student_id, e.title AS event_title
            FROM registrations r
            JOIN users u ON u.id = r.user_id
            JOIN events e ON e.id = r.event_id
            WHERE r.id = ?
            """,
            (reg_id,),
        ).fetchone()
        conn.commit()

    return jsonify({
        "registration": {
            "id": updated["id"],
            "event_id": updated["event_id"],
            "user_id": updated["user_id"],
            "pass_code": updated["pass_code"],
            "status": updated["status"],
            "registered_at": updated["registered_at"],
            "full_name": updated["full_name"],
            "email": updated["email"],
            "organization": updated["organization"],
            "student_id": updated["student_id"],
            "event_title": updated["event_title"],
        }
    }), 200


# ---------------------------------------------------------------------------
# Live Metrics Endpoint
# ---------------------------------------------------------------------------

@app.get("/api/metrics")
def get_metrics():
    with get_connection() as conn:
        summary = conn.execute(
            """
            SELECT
                COUNT(*) AS total_events,
                SUM(CASE WHEN status = 'upcoming' THEN 1 ELSE 0 END) AS upcoming_events,
                COALESCE(SUM(capacity), 0) AS total_capacity
            FROM events
            """
        ).fetchone()

        reg_summary = conn.execute(
            """
            SELECT
                SUM(CASE WHEN status IN ('confirmed', 'checked_in') THEN 1 ELSE 0 END) AS confirmed_registrations,
                SUM(CASE WHEN status = 'checked_in' THEN 1 ELSE 0 END) AS checked_in_count
            FROM registrations
            """
        ).fetchone()

        avg_occ_row = conn.execute(
            """
            SELECT AVG(
                CASE WHEN e.capacity > 0 THEN
                    (CAST(COALESCE(reg_counts.cnt, 0) AS REAL) / e.capacity) * 100.0
                ELSE 0.0 END
            ) AS avg_occupancy_pct
            FROM events e
            LEFT JOIN (
                SELECT event_id, COUNT(*) AS cnt
                FROM registrations
                WHERE status != 'cancelled'
                GROUP BY event_id
            ) reg_counts ON reg_counts.event_id = e.id
            """
        ).fetchone()

        cat_rows = conn.execute(
            """
            SELECT
                e.category,
                COUNT(DISTINCT e.id) AS event_count,
                COALESCE(SUM(e.capacity), 0) AS capacity,
                COALESCE(SUM(COALESCE(reg_counts.cnt, 0)), 0) AS registrations
            FROM events e
            LEFT JOIN (
                SELECT event_id, COUNT(*) AS cnt
                FROM registrations
                WHERE status != 'cancelled'
                GROUP BY event_id
            ) reg_counts ON reg_counts.event_id = e.id
            GROUP BY e.category
            ORDER BY registrations DESC, event_count DESC
            """
        ).fetchall()

        recent_rows = conn.execute(
            """
            SELECT
                r.id,
                r.pass_code,
                r.status,
                r.registered_at,
                u.full_name AS attendee_name,
                u.email AS attendee_email,
                e.id AS event_id,
                e.title AS event_title,
                e.category AS event_category
            FROM registrations r
            JOIN users u ON u.id = r.user_id
            JOIN events e ON e.id = r.event_id
            WHERE r.status != 'cancelled'
            ORDER BY r.registered_at DESC, r.id DESC
            LIMIT 10
            """
        ).fetchall()

    total_events = int(summary["total_events"] or 0)
    upcoming_events = int(summary["upcoming_events"] or 0)
    total_capacity = int(summary["total_capacity"] or 0)
    confirmed_registrations = int(reg_summary["confirmed_registrations"] or 0)
    checked_in_count = int(reg_summary["checked_in_count"] or 0)
    avg_occupancy_pct = round(float(avg_occ_row["avg_occupancy_pct"] or 0.0), 1)

    return jsonify({
        "total_events": total_events,
        "upcoming_events": upcoming_events,
        "total_capacity": total_capacity,
        "confirmed_registrations": confirmed_registrations,
        "checked_in_count": checked_in_count,
        "available_seats": max(0, total_capacity - confirmed_registrations),
        "avg_occupancy_pct": avg_occupancy_pct,
        "category_breakdown": [
            {
                "category": r["category"],
                "event_count": int(r["event_count"]),
                "capacity": int(r["capacity"]),
                "registrations": int(r["registrations"]),
            }
            for r in cat_rows
        ],
        "recent_registrations": [
            {
                "id": r["id"],
                "pass_code": r["pass_code"],
                "status": r["status"],
                "registered_at": r["registered_at"],
                "attendee_name": r["attendee_name"],
                "attendee_email": r["attendee_email"],
                "event_id": r["event_id"],
                "event_title": r["event_title"],
                "event_category": r["event_category"],
            }
            for r in recent_rows
        ],
    }), 200


if __name__ == "__main__":
    app.run(host="127.0.0.1", port=5000, debug=True)
