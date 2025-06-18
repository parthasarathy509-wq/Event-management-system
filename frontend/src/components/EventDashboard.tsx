import type { Event } from '../types';

interface Props {
  events: Event[];
  onBook: (event: Event) => void;
  onEdit: (event: Event) => void;
  onDelete: (event: Event) => void;
}

export default function EventDashboard({ events, onBook, onEdit, onDelete }: Props) {
  if (!events.length) return <p>No events yet. Create one to start taking bookings.</p>;

  return (
    <ul className="events">
      {events.map((event) => (
        <li key={event.id}>
          <div>
            <h2>{event.title}</h2>
            <p>
              {new Date(event.starts_at).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' })}
              , {event.venue}
            </p>
            <p>{event.seats_available} of {event.total_seats} seats left</p>
          </div>
          <div className="actions">
            <button disabled={event.seats_available === 0} onClick={() => onBook(event)}>
              {event.seats_available === 0 ? 'Sold out' : 'Book seats'}
            </button>
            <button className="quiet" onClick={() => onEdit(event)}>Edit</button>
            <button className="quiet" onClick={() => onDelete(event)}>Delete</button>
          </div>
        </li>
      ))}
    </ul>
  );
}
