# Requirement Analysis Document (AlumniConnect)

## 1. Project Overview
**AlumniConnect** is a centralized web platform that acts as a bridge between current students, alumni, and administrators of an educational institution. It aims to stream-line professional tracking, ease coordination of events, publish announcements, and offer mentoring links.

---

## 2. User Roles and Permissions

### 2.1 Admin
*   **Access Level**: Full Administrative Access.
*   **Functions**:
    *   **User Management**: Approve, reject, or suspend registration requests for both alumni and students.
    *   **Content Moderation**: Edit or delete notices, forums, and inappropriate profile details.
    *   **Announcement Management**: Publish official system notices and administrative alerts.
    *   **Dashboard Insights**: Monitor platform growth, active user rates, department stats, and event feedback.

### 2.2 Alumni
*   **Access Level**: Authenticated Alumni Users.
*   **Functions**:
    *   **Profile Control**: Build and edit dynamic professional portfolios (academic records, company history, contact links, specializations, skills).
    *   **Mentorship Toggle**: Mark profile as "Available for Mentorship" to accept career queries from students.
    *   **Directory Access**: Query and filters on directory database to discover fellow classmates and contact them.
    *   **Content Creation**: Publish event invites, job opportunities, and general forum posts.

### 2.3 Student
*   **Access Level**: Authenticated Student Users.
*   **Functions**:
    *   **Academic Profile**: Maintain a profile indicating their current semester, department, skills, and academic interests.
    *   **Directory Exploration**: Search for verified alumni mentors by department, graduating year, company, or field of study.
    *   **Engagement**: Register attendance (RSVP) for events, read official notices, and request contact details for mentoring queries.

---

## 3. Detailed Functional Requirements

### 3.1 Registration and Authentication
*   **Signup Validation**:
    *   Alumni must provide graduation batch, roll number/ID, and department.
    *   Students must sign up using institution-assigned student email addresses (e.g., `*@college.edu`).
*   **Account Verification**:
    *   Alumni accounts remain in an "unverified/pending" status until an Admin reviews and approves their graduation records.
*   **Login Flow**: Secure login using Email + Password, secured by JSON Web Tokens (JWT) stored in HTTP-Only cookies.

### 3.2 Alumni Directory & Search filters
*   **Listing View**: Paginated roster of verified alumni.
*   **Filtering Parameters**:
    *   *Search*: Free-text search matching name, bio, or skills.
    *   *Batch*: Dropdown filter for graduation years.
    *   *Department*: Filtering based on departments (Computer Science, Mechanical, Electronics, etc.).
    *   *Company / Industry*: Grouping by current employer or field of practice.

### 3.3 Profile Management System
*   **Basic Info**: Name, profile photo, social link integrations (LinkedIn, GitHub).
*   **Experience Timeline**: Multi-item history containing company name, title, start date, end date, and description.
*   **Education History**: Dynamic list detailing degree, major, year, and institution.

### 3.4 Events and Announcement System
*   **Event Scheduling**: Organizers can declare details including: Event title, cover image, type (Virtual/In-person), location/URL link, date/time, and description.
*   **RSVP Check**: Allow users to click "RSVP" to mark interest; hosts can export list of attendees.
*   **Notice Board**: Admin-exclusive pinned notifications showing urgent institutional declarations.

### 3.5 Admin Dashboard
*   **Overview Stats**: Displays cards for total active users, pending verifications, events hosted this month.
*   **Verification Queue**: Renders profile submissions side-by-side with submitted academic proof for quick approval or rejection comments.

---

## 4. Non-Functional Requirements

*   **Security**: Protect all private contact details behind authentication. Passwords must be hashed using bcrypt before database storage.
*   **Usability**: Device-responsive interfaces utilizing clean accessibility guidelines and fast navigation.
*   **Performance**: Fast load speeds on directories via server-side pagination and optimized query indexes.
