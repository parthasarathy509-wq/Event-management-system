import type { Request, Response } from 'express';
import { pool, transaction } from '../db';
import { HttpError, positiveInt, text } from '../http';

export async function listBookings(_req: Request, res: Response) {
  const { rows } = await pool.query(
    `SELECT b.*, u.name, u.email, e.title AS event_title
     FROM bookings b
     JOIN users u ON u.id = b.user_id
     JOIN events e ON e.id = b.event_id
     ORDER BY b.created_at DESC`,
  );
  res.json(rows);
}

export async function createBooking(req: Request, res: Response) {
  const body = req.body ?? {};
  const eventId = positiveInt(body.event_id, 'event_id');
  const seats = positiveInt(body.seats, 'seats');
  const name = text(body.name, 'name');
  const email = text(body.email, 'email').toLowerCase();
  if (seats > 10) throw new HttpError(400, 'You can book at most 10 seats');

  const confirmation = await transaction(async (db) => {
    const event = await db.query(
      `UPDATE events SET seats_available = seats_available - $1
       WHERE id = $2 AND seats_available >= $1 AND starts_at > now()
       RETURNING *`,
      [seats, eventId],
    );
    if (!event.rows[0]) throw new HttpError(409, 'Not enough seats, or the event is closed');

    const user = await db.query(
      `INSERT INTO users (name, email) VALUES ($1, $2)
       ON CONFLICT (email) DO UPDATE SET email = EXCLUDED.email
       RETURNING *`,
      [name, email],
    );
    const booking = await db.query(
      'INSERT INTO bookings (user_id, event_id, seats) VALUES ($1, $2, $3) RETURNING *',
      [user.rows[0].id, eventId, seats],
    );
    return { booking: booking.rows[0], event: event.rows[0], user: user.rows[0] };
  });

  res.status(201).json(confirmation);
}

export async function cancelBooking(req: Request, res: Response) {
  const id = positiveInt(req.params.id, 'id');
  await transaction(async (db) => {
    const { rows } = await db.query('DELETE FROM bookings WHERE id = $1 RETURNING *', [id]);
    if (!rows[0]) throw new HttpError(404, 'Booking not found');
    await db.query('UPDATE events SET seats_available = seats_available + $1 WHERE id = $2', [
      rows[0].seats,
      rows[0].event_id,
    ]);
  });
  res.status(204).end();
}
