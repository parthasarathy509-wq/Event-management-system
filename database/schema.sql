DROP TABLE IF EXISTS bookings, events, users;

CREATE TABLE users (
  id         INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  name       VARCHAR(100) NOT NULL CHECK (btrim(name) <> ''),
  email      VARCHAR(255) NOT NULL UNIQUE,
  role       VARCHAR(20)  NOT NULL DEFAULT 'attendee' CHECK (role IN ('attendee','organizer')),
  created_at TIMESTAMPTZ  NOT NULL DEFAULT now()
);

CREATE TABLE events (
  id              INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  organizer_id    INT NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
  title           VARCHAR(150) NOT NULL CHECK (btrim(title) <> ''),
  venue           VARCHAR(150) NOT NULL CHECK (btrim(venue) <> ''),
  starts_at       TIMESTAMPTZ NOT NULL,
  total_seats     INT NOT NULL CHECK (total_seats > 0),
  seats_available INT NOT NULL,
  CONSTRAINT seats_within_capacity CHECK (seats_available BETWEEN 0 AND total_seats)
);

CREATE TABLE bookings (
  id         INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  reference  VARCHAR(13) NOT NULL UNIQUE
             DEFAULT 'BK-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 10)),
  user_id    INT NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
  event_id   INT NOT NULL REFERENCES events(id) ON DELETE RESTRICT,
  seats      INT NOT NULL CHECK (seats BETWEEN 1 AND 10),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_events_starts_at ON events(starts_at);
CREATE INDEX idx_events_organizer ON events(organizer_id);
CREATE INDEX idx_bookings_event   ON bookings(event_id);
CREATE INDEX idx_bookings_user    ON bookings(user_id);

-- Seed data
INSERT INTO users (name, email, role) VALUES
  ('Priya Raman', 'priya@example.com', 'organizer'),
  ('Arjun Mehta', 'arjun@example.com', 'attendee');

INSERT INTO events (organizer_id, title, venue, starts_at, total_seats, seats_available) VALUES
  (1, 'React Summit South', 'IITM Research Park', '2027-02-13 09:30+05:30', 120, 118),
  (1, 'SQL Performance Workshop', 'Anna Centenary Library', '2027-03-06 10:00+05:30', 30, 30),
  (1, 'Founders Evening', 'T. Nagar Hub', '2027-03-20 18:00+05:30', 2, 2);

INSERT INTO bookings (user_id, event_id, seats) VALUES (2, 1, 2);
