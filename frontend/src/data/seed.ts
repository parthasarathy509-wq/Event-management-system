import type { Booking, Event, User } from '../types';

const created_at = '2026-12-01T04:30:00Z';

export const users: User[] = [
  { id: 1, name: 'Priya Raman', email: 'priya@example.com', role: 'organizer', created_at },
  { id: 2, name: 'Arjun Mehta', email: 'arjun@example.com', role: 'attendee', created_at },
];

export const events: Event[] = [
  { id: 1, organizer_id: 1, title: 'React Summit South', venue: 'IITM Research Park',
    starts_at: '2027-02-13T04:00:00Z', total_seats: 120, seats_available: 118 },
  { id: 2, organizer_id: 1, title: 'SQL Performance Workshop', venue: 'Anna Centenary Library',
    starts_at: '2027-03-06T04:30:00Z', total_seats: 30, seats_available: 30 },
  { id: 3, organizer_id: 1, title: 'Founders Evening', venue: 'T. Nagar Hub',
    starts_at: '2027-03-20T12:30:00Z', total_seats: 2, seats_available: 2 },
];

export const bookings: Booking[] = [
  { id: 1, reference: 'BK-SEED000001', user_id: 2, event_id: 1, seats: 2, created_at },
];
