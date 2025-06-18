import { useEffect, useState } from 'react';
import EventDashboard from './components/EventDashboard';
import EventForm from './components/EventForm';
import RegistrationModal from './components/RegistrationModal';
import { deleteEvent, getEvents } from './services/eventService';
import type { Event } from './types';

export default function App() {
  const [events, setEvents] = useState<Event[]>([]);
  const [editing, setEditing] = useState<Event | 'new' | null>(null);
  const [booking, setBooking] = useState<Event | null>(null);
  const [error, setError] = useState('');

  const refresh = () => getEvents().then(setEvents).catch((e: Error) => setError(e.message));
  useEffect(() => { refresh(); }, []);

  async function remove(event: Event) {
    if (!window.confirm(`Delete "${event.title}"?`)) return;
    try {
      await deleteEvent(event.id);
      setError('');
      await refresh();
    } catch (e) {
      setError((e as Error).message);
    }
  }

  return (
    <main>
      <header>
        <h1>Upcoming events</h1>
        <button onClick={() => setEditing('new')}>Create event</button>
      </header>
      {error && <p role="alert">{error}</p>}
      {editing && (
        <EventForm
          key={editing === 'new' ? 'new' : editing.id}
          event={editing === 'new' ? undefined : editing}
          onClose={() => setEditing(null)}
          onSaved={() => { setEditing(null); refresh(); }}
        />
      )}
      <EventDashboard events={events} onBook={setBooking} onEdit={setEditing} onDelete={remove} />
      {booking && (
        <RegistrationModal event={booking} onBooked={refresh} onClose={() => setBooking(null)} />
      )}
    </main>
  );
}
