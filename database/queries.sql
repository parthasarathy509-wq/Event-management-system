-- Run once on a freshly loaded schema.sql

-- CREATE
INSERT INTO users (name, email) VALUES ('Meera Iyer', 'meera@example.com');
INSERT INTO events (organizer_id, title, venue, starts_at, total_seats, seats_available)
SELECT id, 'API Design Clinic', 'Online', '2027-04-10 11:00+05:30', 50, 50
FROM users WHERE email = 'priya@example.com';

-- READ: events with organizer (JOIN)
SELECT e.title, e.starts_at, e.seats_available, u.name AS organizer
FROM events e
JOIN users u ON u.id = e.organizer_id
ORDER BY e.starts_at;

-- READ: bookings with attendee and event (multi-table JOIN)
SELECT b.reference, u.name, e.title, b.seats
FROM bookings b
JOIN users u  ON u.id = b.user_id
JOIN events e ON e.id = b.event_id;

-- UPDATE
UPDATE events SET venue = 'Virtual (Zoom)' WHERE title = 'API Design Clinic';

-- TRANSACTION: book 2 seats atomically.
-- The UPDATE locks the row. With too few seats it returns nothing, so no booking is inserted.
BEGIN;
WITH reserved AS (
  UPDATE events SET seats_available = seats_available - 2
  WHERE title = 'API Design Clinic' AND seats_available >= 2
  RETURNING id
)
INSERT INTO bookings (user_id, event_id, seats)
SELECT u.id, reserved.id, 2
FROM reserved, users u
WHERE u.email = 'meera@example.com';
COMMIT;

-- DELETE: cancel the booking and release its seats, then remove the demo rows
BEGIN;
WITH cancelled AS (
  DELETE FROM bookings
  WHERE user_id = (SELECT id FROM users WHERE email = 'meera@example.com')
  RETURNING event_id, seats
)
UPDATE events e SET seats_available = e.seats_available + c.seats
FROM cancelled c WHERE e.id = c.event_id;
DELETE FROM events WHERE title = 'API Design Clinic';
DELETE FROM users WHERE email = 'meera@example.com';
COMMIT;
