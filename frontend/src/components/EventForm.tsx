import { useState, type FormEvent } from 'react';
import { saveEvent } from '../services/eventService';
import type { Event } from '../types';

interface Props {
  event?: Event;
  onSaved: () => void;
  onClose: () => void;
}

const toLocalInput = (iso: string) => {
  const d = new Date(iso);
  return new Date(d.getTime() - d.getTimezoneOffset() * 60_000).toISOString().slice(0, 16);
};

export default function EventForm({ event, onSaved, onClose }: Props) {
  const [error, setError] = useState('');

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    try {
      await saveEvent(
        {
          title: String(data.get('title')).trim(),
          venue: String(data.get('venue')).trim(),
          starts_at: new Date(String(data.get('starts_at'))).toISOString(),
          total_seats: Number(data.get('total_seats')),
        },
        event?.id,
      );
      onSaved();
    } catch (err) {
      setError((err as Error).message);
    }
  }

  return (
    <form className="panel" onSubmit={submit}>
      <h2>{event ? 'Edit event' : 'New event'}</h2>
      <label>Title <input name="title" required maxLength={150} defaultValue={event?.title} /></label>
      <label>Venue <input name="venue" required maxLength={150} defaultValue={event?.venue} /></label>
      <label>
        Starts
        <input name="starts_at" type="datetime-local" required
          defaultValue={event && toLocalInput(event.starts_at)} />
      </label>
      <label>
        Total seats
        <input name="total_seats" type="number" min={1} required defaultValue={event?.total_seats} />
      </label>
      {error && <p role="alert">{error}</p>}
      <div className="actions">
        <button>Save event</button>
        <button type="button" className="quiet" onClick={onClose}>Cancel</button>
      </div>
    </form>
  );
}
