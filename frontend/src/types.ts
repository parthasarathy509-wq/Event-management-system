export interface User {
  id: number;
  name: string;
  email: string;
  role: 'attendee' | 'organizer';
  created_at: string;
}

export interface Event {
  id: number;
  organizer_id: number;
  title: string;
  venue: string;
  starts_at: string;
  total_seats: number;
  seats_available: number;
}

export interface Booking {
  id: number;
  reference: string;
  user_id: number;
  event_id: number;
  seats: number;
  created_at: string;
}

export type EventInput = Pick<Event, 'title' | 'venue' | 'starts_at' | 'total_seats'>;
export type BookingInput = Pick<User, 'name' | 'email'> & Pick<Booking, 'event_id' | 'seats'>;

export interface Confirmation {
  booking: Booking;
  event: Event;
  user: User;
}
