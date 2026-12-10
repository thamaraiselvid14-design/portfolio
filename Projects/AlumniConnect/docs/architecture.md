# System Architecture and Design (AlumniConnect)

This document details the architectural composition, database tables, and REST API router structure of the platform.

---

## 1. System Components & Flow
The application uses a decoupled client-server architecture:

1.  **Frontend Client (React/SPA)**:
    *   Makes async AJAX requests using standard fetch/axios clients.
    *   Handles routing dynamically using client-side routing systems (e.g., React Router).
    *   Stores state locally (authenticated user, view filters).
2.  **API Server (Express/Node.js)**:
    *   Renders REST API endpoints.
    *   Secures requests via JWT signature verification.
    *   Validates inbound bodies and forwards clean input to the database controllers.
3.  **Database (PostgreSQL)**:
    *   Provides relational schema definitions, foreign key integrity checks, and indexed fields for directory lookups.

---

## 2. Database Schema (PostgreSQL)

```sql
-- Enums
CREATE TYPE user_role AS ENUM ('ADMIN', 'ALUMNI', 'STUDENT');
CREATE TYPE rsvp_status AS ENUM ('YES', 'NO', 'MAYBE');

-- Users Table
CREATE TABLE users (
    id SERIAL PRIMARY KEY,
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    role user_role NOT NULL,
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    avatar_url TEXT,
    is_verified BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Alumni Profiles
CREATE TABLE alumni_profiles (
    id SERIAL PRIMARY KEY,
    user_id INT REFERENCES users(id) ON DELETE CASCADE UNIQUE,
    batch_year INT NOT NULL,
    department VARCHAR(100) NOT NULL,
    current_company VARCHAR(150),
    job_title VARCHAR(150),
    skills TEXT[],
    linkedin_url TEXT,
    github_url TEXT,
    is_mentoring_available BOOLEAN DEFAULT FALSE
);

-- Professional Experiences
CREATE TABLE experiences (
    id SERIAL PRIMARY KEY,
    alumni_profile_id INT REFERENCES alumni_profiles(id) ON DELETE CASCADE,
    company VARCHAR(150) NOT NULL,
    role VARCHAR(150) NOT NULL,
    start_date DATE NOT NULL,
    end_date DATE,
    description TEXT
);

-- Events Table
CREATE TABLE events (
    id SERIAL PRIMARY KEY,
    title VARCHAR(200) NOT NULL,
    description TEXT NOT NULL,
    cover_image_url TEXT,
    event_date TIMESTAMP NOT NULL,
    location VARCHAR(255),
    link TEXT,
    created_by INT REFERENCES users(id) ON DELETE SET NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Event RSVPs
CREATE TABLE event_rsvps (
    id SERIAL PRIMARY KEY,
    event_id INT REFERENCES events(id) ON DELETE CASCADE,
    user_id INT REFERENCES users(id) ON DELETE CASCADE,
    status rsvp_status NOT NULL DEFAULT 'YES',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE (event_id, user_id)
);

-- Announcements Table
CREATE TABLE announcements (
    id SERIAL PRIMARY KEY,
    title VARCHAR(200) NOT NULL,
    content TEXT NOT NULL,
    is_pinned BOOLEAN DEFAULT FALSE,
    created_by INT REFERENCES users(id) ON DELETE CASCADE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

---

## 3. Core REST API Endpoints

### 3.1 Authentication
*   `POST /api/auth/register` - Registers student or alumni.
*   `POST /api/auth/login` - Validates credentials, issues JWT HTTP-only cookie.
*   `POST /api/auth/logout` - Clears cookie.
*   `GET /api/auth/me` - Resolves identity session data.

### 3.2 Alumni Directory & Profiles
*   `GET /api/alumni` - Fetches directory entries (supports page pagination and filters: `batch`, `dept`, `search`).
*   `GET /api/alumni/:userId` - Retrieves extensive profile.
*   `PUT /api/alumni/:userId` - Updates current user profile details.

### 3.3 Events
*   `GET /api/events` - Queries list of upcoming events.
*   `POST /api/events` - Creates an event record (Alumni/Admin only).
*   `POST /api/events/:eventId/rsvp` - Posts user reservation status.

### 3.4 Announcements
*   `GET /api/announcements` - List of announcements.
*   `POST /api/announcements` - Publishes a new alert (Admin only).

### 3.5 Administrative Dashboard
*   `GET /api/admin/metrics` - Platform analytical parameters.
*   `GET /api/admin/users/pending` - Renders registrations awaiting review.
*   `PUT /api/admin/users/:userId/verify` - Updates user verification status.
