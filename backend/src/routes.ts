import { Router } from 'express';
import * as users from './controllers/users';
import * as events from './controllers/events';
import * as bookings from './controllers/bookings';

export const router = Router();

router.get('/users', users.listUsers);
router.post('/users', users.createUser);
router.put('/users/:id', users.updateUser);
router.delete('/users/:id', users.deleteUser);

router.get('/events', events.listEvents);
router.post('/events', events.createEvent);
router.put('/events/:id', events.updateEvent);
router.delete('/events/:id', events.deleteEvent);

router.get('/bookings', bookings.listBookings);
router.post('/bookings', bookings.createBooking);
router.delete('/bookings/:id', bookings.cancelBooking);
