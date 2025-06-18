import type { Request, Response } from 'express';
import { pool } from '../db';
import { HttpError, positiveInt, text } from '../http';

const fields = (body: Record<string, unknown> = {}) => [
  text(body.title, 'title'),
  text(body.venue, 'venue'),
  text(body.starts_at, 'starts_at'),
  positiveInt(body.total_seats, 'total_seats'),
];

export async function listEvents(_req: Request, res: Response) {
  const { rows } = await pool.query(
    `SELECT e.*, u.name AS organizer_name
     FROM events e JOIN users u ON u.id = e.organizer_id
     ORDER BY e.starts_at`,
  );
  res.json(rows);
}

export async function createEvent(req: Request, res: Response) {
  const organizerId = positiveInt(req.body?.organizer_id, 'organizer_id');
  const { rows } = await pool.query(
    `INSERT INTO events (title, venue, starts_at, total_seats, seats_available, organizer_id)
     VALUES ($1, $2, $3, $4::int, $4::int, $5) RETURNING *`,
    [...fields(req.body), organizerId],
  );
  res.status(201).json(rows[0]);
}

export async function updateEvent(req: Request, res: Response) {
  // Capacity changes shift availability; the CHECK constraint blocks going below seats already sold.
  const { rows } = await pool.query(
    `UPDATE events SET title = $1, venue = $2, starts_at = $3,
       seats_available = seats_available + ($4::int - total_seats), total_seats = $4::int
     WHERE id = $5 RETURNING *`,
    [...fields(req.body), positiveInt(req.params.id, 'id')],
  );
  if (!rows[0]) throw new HttpError(404, 'Event not found');
  res.json(rows[0]);
}

export async function deleteEvent(req: Request, res: Response) {
  const { rowCount } = await pool.query('DELETE FROM events WHERE id = $1', [
    positiveInt(req.params.id, 'id'),
  ]);
  if (!rowCount) throw new HttpError(404, 'Event not found');
  res.status(204).end();
}
