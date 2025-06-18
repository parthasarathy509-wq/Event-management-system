import type { Request, Response } from 'express';
import { pool } from '../db';
import { HttpError, positiveInt, text } from '../http';

const found = <T>(row: T | undefined): T => {
  if (!row) throw new HttpError(404, 'User not found');
  return row;
};

export async function listUsers(_req: Request, res: Response) {
  const { rows } = await pool.query('SELECT * FROM users ORDER BY id');
  res.json(rows);
}

export async function createUser(req: Request, res: Response) {
  const { name, email, role = 'attendee' } = req.body ?? {};
  const { rows } = await pool.query(
    'INSERT INTO users (name, email, role) VALUES ($1, $2, $3) RETURNING *',
    [text(name, 'name'), text(email, 'email').toLowerCase(), role],
  );
  res.status(201).json(rows[0]);
}

export async function updateUser(req: Request, res: Response) {
  const { name, email } = req.body ?? {};
  const { rows } = await pool.query(
    'UPDATE users SET name = $1, email = $2 WHERE id = $3 RETURNING *',
    [text(name, 'name'), text(email, 'email').toLowerCase(), positiveInt(req.params.id, 'id')],
  );
  res.json(found(rows[0]));
}

export async function deleteUser(req: Request, res: Response) {
  const { rows } = await pool.query('DELETE FROM users WHERE id = $1 RETURNING id', [
    positiveInt(req.params.id, 'id'),
  ]);
  found(rows[0]);
  res.status(204).end();
}
