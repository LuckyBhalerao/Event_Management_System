from __future__ import annotations

import os
import sqlite3
from datetime import datetime, timezone
from pathlib import Path
from werkzeug.security import generate_password_hash

BASE_DIR = Path(__file__).resolve().parent
DB_PATH = Path(os.environ.get("EMS_DATABASE_PATH", BASE_DIR / "events.db"))
DB_PATH.parent.mkdir(parents=True, exist_ok=True)
SCHEMA_PATH = BASE_DIR / "schema.sql"


def utc_now_iso() -> str:
    return datetime.now(timezone.utc).isoformat()


def get_connection() -> sqlite3.Connection:
    """Return a SQLite connection with row_factory and foreign_keys enabled."""
    conn = sqlite3.connect(str(DB_PATH), timeout=15.0)
    conn.row_factory = sqlite3.Row
    conn.execute("PRAGMA foreign_keys = ON;")
    return conn


def init_db() -> None:
    """Initialize database schema and seed initial data if users table is empty."""
    schema_sql = SCHEMA_PATH.read_text(encoding="utf-8")
    with get_connection() as conn:
        conn.executescript(schema_sql)
        row = conn.execute("SELECT COUNT(*) AS cnt FROM users").fetchone()
        if row and row["cnt"] == 0:
            _seed_initial_data(conn)
        conn.commit()


def _seed_initial_data(conn: sqlite3.Connection) -> None:
    now = utc_now_iso()

    # Seed one organizer/admin account and one participant account
    admin_cursor = conn.execute(
        """
        INSERT INTO users (full_name, email, password_hash, role, organization, student_id, created_at)
        VALUES (?, ?, ?, ?, ?, ?, ?)
        """,
        (
            "Lucky Bhalerao",
            "lucky775808@gmail.com",
            generate_password_hash("Admin@2026"),
            "admin",
            "Campus Event Operations & Administration",
            None,
            now,
        ),
    )
    admin_id = admin_cursor.lastrowid

    participant_cursor = conn.execute(
        """
        INSERT INTO users (full_name, email, password_hash, role, organization, student_id, created_at)
        VALUES (?, ?, ?, ?, ?, ?, ?)
        """,
        (
            "Alex Rivera",
            "alex.rivera@university.edu",
            generate_password_hash("Student@2026"),
            "participant",
            "Computer Science & Engineering",
            "STU-2026-081",
            now,
        ),
    )
    participant_id = participant_cursor.lastrowid

    # Seed realistic campus & enterprise events
    seed_events = [
        (
            "AI & Distributed Systems Symposium 2026",
            "Keynote panels and live architecture reviews covering fault-tolerant microservices, edge inference, and applied machine learning.",
            "Technology",
            "Turing Auditorium, Hall A",
            "San Francisco",
            "2026-12-18",
            "09:30",
            "16:30",
            180,
            admin_id,
            "upcoming",
            1,
            now,
        ),
        (
            "Product Design & Accessibility Workshop",
            "Hands-on studio session on WCAG 2.2 compliance, interactive prototyping, and rapid usability testing with real users.",
            "Workshop",
            "Innovation Lab 302",
            "San Francisco",
            "2026-12-20",
            "14:00",
            "17:00",
            45,
            admin_id,
            "upcoming",
            1,
            now,
        ),
        (
            "Annual Venture & Founder Summit",
            "Connect with seed-stage founders, university spinouts, and institutional mentors for pitch feedback and networking.",
            "Conference",
            "Grand Convocation Center",
            "Palo Alto",
            "2026-12-22",
            "10:00",
            "18:00",
            250,
            admin_id,
            "upcoming",
            1,
            now,
        ),
        (
            "Winter Research & Capstone Showcase",
            "Undergraduate and graduate research teams present peer-reviewed posters, hardware prototypes, and live software demos.",
            "Academic",
            "Engineering Atrium",
            "Berkeley",
            "2026-12-14",
            "11:00",
            "15:30",
            120,
            admin_id,
            "ongoing",
            1,
            now,
        ),
        (
            "Cybersecurity Capture-the-Flag Open",
            "Team-based defensive and offensive security challenge featuring web exploitation, cryptography, and incident response.",
            "Technology",
            "Cyber Operations Center",
            "San Jose",
            "2026-12-28",
            "09:00",
            "17:00",
            80,
            admin_id,
            "upcoming",
            1,
            now,
        ),
    ]

    event_ids: list[int] = []
    for ev in seed_events:
        cur = conn.execute(
            """
            INSERT INTO events (
                title, description, category, venue, city,
                event_date, start_time, end_time, capacity,
                organizer_id, status, registration_open, created_at
            )
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            """,
            ev,
        )
        event_ids.append(cur.lastrowid)

    # Seed two initial registrations for the seeded participant
    conn.execute(
        """
        INSERT INTO registrations (event_id, user_id, pass_code, status, registered_at)
        VALUES (?, ?, ?, ?, ?)
        """,
        (event_ids[0], participant_id, "EMS-261001", "confirmed", now),
    )
    conn.execute(
        """
        INSERT INTO registrations (event_id, user_id, pass_code, status, registered_at)
        VALUES (?, ?, ?, ?, ?)
        """,
        (event_ids[3], participant_id, "EMS-261002", "checked_in", now),
    )
