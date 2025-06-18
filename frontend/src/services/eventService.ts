import * as seed from '../data/seed';
import type { Booking, BookingInput, Confirmation, Event, EventInput, User } from '../types';

// Set VITE_API_URL=/api to use the real backend. Otherwise data lives in memory.
const API: string | undefined = import.meta.env.VITE_API_URL;

let events: Event[] = [...seed.events];
const users: User[] = [...seed.users];
const bookings: Booking[] = [...seed.bookings];
const nextId = (rows: { id: number }[]) => Math.max(0, ...rows.map((r) => r.id)) + 1;

async function request<T>(path: string, method = 'GET', body?: unknown): Promise<T> {
  const res = await fetch(`${API}${path}`, {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: body ? JSON.stringify(body) : undefined,
  });
  if (res.status === 204) return undefined as T;
  const data = await res.json();
  if (!res.ok) throw new Error(data.error);
  return data as T;
}

export async function getEvents(): Promise<Event[]> {
  return API ? request('/events') : [...events];
}

export async function saveEvent(input: EventInput, id?: number): Promise<void> {
  if (API) {
    await request(id ? `/events/${id}` : '/events', id ? 'PUT' : 'POST', { ...input, organizer_id: 1 });
    return;
  }
  const current = events.find((e) => e.id === id);
  const sold = current ? current.total_seats - current.seats_available : 0;
  if (input.total_seats < sold) throw new Error(`${sold} seats are already booked`);
  const saved: Event = {
    ...input,
    id: current?.id ?? nextId(events),
    organizer_id: current?.organizer_id ?? 1,
    seats_available: input.total_seats - sold,
  };
  events = current ? events.map((e) => (e.id === id ? saved : e)) : [...events, saved];
}

export async function deleteEvent(id: number): Promise<void> {
  if (API) return request(`/events/${id}`, 'DELETE');
  if (bookings.some((b) => b.event_id === id)) throw new Error('This event has bookings and cannot be deleted');
  events = events.filter((e) => e.id !== id);
}

export async function bookSeats(input: BookingInput): Promise<Confirmation> {
  if (API) return request('/bookings', 'POST', input);

  const event = events.find((e) => e.id === input.event_id);
  if (!event || new Date(event.starts_at) <= new Date()) throw new Error('This event is closed');
  if (!Number.isInteger(input.seats) || input.seats < 1 || input.seats > 10)
    throw new Error('Choose between 1 and 10 seats');
  if (input.seats > event.seats_available) throw new Error(`Only ${event.seats_available} seats left`);

  const email = input.email.trim().toLowerCase();
  const created_at = new Date().toISOString();
  let user = users.find((u) => u.email === email);
  if (!user) {
    user = { id: nextId(users), name: input.name.trim(), email, role: 'attendee', created_at };
    users.push(user);
  }
  const booking: Booking = {
    id: nextId(bookings),
    reference: `BK-${crypto.randomUUID().replace(/-/g, '').slice(0, 10).toUpperCase()}`,
    user_id: user.id,
    event_id: event.id,
    seats: input.seats,
    created_at,
  };
  bookings.push(booking);
  const updated = { ...event, seats_available: event.seats_available - input.seats };
  events = events.map((e) => (e.id === event.id ? updated : e));
  return { booking, event: updated, user };
}
