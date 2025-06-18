import { useState, type FormEvent } from 'react';
import { bookSeats } from '../services/eventService';
import type { Confirmation, Event } from '../types';

interface Props {
  event: Event;
  onBooked: () => void;
  onClose: () => void;
}

export default function RegistrationModal({ event, onBooked, onClose }: Props) {
  const [receipt, setReceipt] = useState<Confirmation | null>(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    setBusy(true);
    setError('');
    try {
      setReceipt(await bookSeats({
        event_id: event.id,
        name: String(data.get('name')),
        email: String(data.get('email')),
        seats: Number(data.get('seats')),
      }));
      onBooked();
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="backdrop">
      <div className="panel" role="dialog" aria-modal="true" aria-label={`Book ${event.title}`}>
        {receipt ? (
          <>
            <h2>Booking confirmed</h2>
            <div className="ticket">
              <strong>{receipt.booking.reference}</strong>
              <p>{receipt.event.title}, {receipt.event.venue}</p>
              <p>{new Date(receipt.event.starts_at).toLocaleString()}</p>
              <p>{receipt.user.name} ({receipt.user.email})</p>
              <p>Seats booked: {receipt.booking.seats}</p>
            </div>
            <button onClick={onClose}>Done</button>
          </>
        ) : (
          <form onSubmit={submit}>
            <h2>{event.title}</h2>
            <label>Name <input name="name" required maxLength={100} autoFocus /></label>
            <label>Email <input name="email" type="email" required /></label>
            <label>
              Seats
              <input name="seats" type="number" required defaultValue={1} min={1}
                max={Math.min(10, event.seats_available)} />
            </label>
            {error && <p role="alert">{error}</p>}
            <div className="actions">
              <button disabled={busy}>{busy ? 'Booking…' : 'Confirm booking'}</button>
              <button type="button" className="quiet" onClick={onClose}>Cancel</button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
