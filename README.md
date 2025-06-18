# Event Management System

A full-stack showcase built with React, TypeScript, Express and PostgreSQL. Organizers manage events, and attendees book seats and receive an instant confirmation.

## Key features
- Create, view, edit and delete events
- Seat booking with a unique reference and on-screen receipt
- Overbooking prevented by a transaction and database constraints
- Raw, parameterized SQL with no ORM
- Frontend demo mode that needs no database

## Architecture

```mermaid
flowchart LR
  UI[React components] --> S[eventService]
  S -->|demo mode| M[(In-memory seed)]
  S -->|API mode| API[Express controllers]
  API --> DB[(PostgreSQL)]
```

| Folder | Contents |
|---|---|
| `database/` | Schema, seed data, example queries |
| `backend/src/` | Routes, controllers, transaction helper, error handling |
| `frontend/src/` | Components, services, types, seed state |

## Database

```mermaid
erDiagram
  USERS ||--o{ EVENTS : organizes
  USERS ||--o{ BOOKINGS : makes
  EVENTS ||--o{ BOOKINGS : receives
  USERS {
    int id PK
    string name
    string email UK
    string role
    timestamptz created_at
  }
  EVENTS {
    int id PK
    int organizer_id FK
    string title
    string venue
    timestamptz starts_at
    int total_seats
    int seats_available
  }
  BOOKINGS {
    int id PK
    string reference UK
    int user_id FK
    int event_id FK
    int seats
    timestamptz created_at
  }
```

## API endpoints

| Method | Path | Purpose |
|---|---|---|
| GET, POST | `/api/users` | List or create users |
| PUT, DELETE | `/api/users/:id` | Update or delete a user |
| GET, POST | `/api/events` | List or create events |
| PUT, DELETE | `/api/events/:id` | Update or delete an event |
| GET, POST | `/api/bookings` | List or create bookings |
| DELETE | `/api/bookings/:id` | Cancel a booking and release seats |

Example request to `POST /api/bookings`:
```json
{ "event_id": 2, "name": "Meera Iyer", "email": "meera@example.com", "seats": 2 }
```
The `201` response contains `booking`, `event` and `user` objects.

## Booking workflow
1. The form validates the input.
2. The API opens a transaction.
3. A conditional `UPDATE` reserves seats only if enough remain. It locks the row, so concurrent requests cannot oversell.
4. The user is found or created by email.
5. The booking is inserted and the database generates its reference.
6. The transaction commits, or rolls back on any failure.
7. The UI shows the receipt and refreshes seat counts.

## Local setup
Requires Node.js 20.6+ and, for API mode, PostgreSQL 13+.

**Demo mode** (data resets on reload)
```bash
cd frontend
npm install
npm run dev
```
Open http://localhost:5173.

**Full-stack mode**
```bash
createdb event_db
psql -d event_db -f database/schema.sql   # drops and recreates the tables
cd backend
cp .env.example .env                      # edit DATABASE_URL
npm install
npm run dev
```
In a second terminal:
```bash
cd frontend
echo "VITE_API_URL=/api" > .env.local
npm install
npm run dev
```
Run the SQL examples with `psql -d event_db -f database/queries.sql`.

## Scope and limitations
This is a portfolio project, not a production service. It has no authentication or authorization, so anyone who can reach the API can change data. New events are assigned to the seeded organizer. There are no automated tests yet, and the UI does not include booking cancellation or user management (both are available through the API).
