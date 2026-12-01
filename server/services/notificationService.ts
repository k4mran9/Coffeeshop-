import crypto from 'node:crypto';
import { Router, type Request, type Response } from 'express';
import { CAFE_LOCATIONS, type MicroservicesStore } from '../store';

export function createNotificationRouter(store: MicroservicesStore): Router {
  const router = Router();

  router.get('/locations', (_req: Request, res: Response) => {
    res.json({ locations: CAFE_LOCATIONS });
  });

  router.post('/contact', (req: Request, res: Response) => {
    const name = typeof req.body?.name === 'string' ? req.body.name.trim() : '';
    const email = typeof req.body?.email === 'string' ? req.body.email.trim() : '';
    const message = typeof req.body?.message === 'string' ? req.body.message.trim() : '';

    if (name.length < 2 || name.length > 80) {
      res.status(400).json({ error: 'Please enter your name.' });
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      res.status(400).json({ error: 'Please enter a valid email address.' });
      return;
    }
    if (message.length < 5 || message.length > 1200) {
      res.status(400).json({ error: 'Please enter a message (at least 5 characters).' });
      return;
    }

    const submission = {
      id: `INQ-${crypto.randomInt(1000, 9999)}`,
      name,
      email,
      message,
      createdAt: new Date().toISOString(),
    };

    store.addContactSubmission(submission);
    store.emitEvent(
      'notification-service',
      'contact.received',
      `Received inquiry ${submission.id} from ${submission.name}.`,
    );

    res.status(201).json({
      ticketId: submission.id,
      message: `Thank you, ${submission.name}. Your message (${submission.id}) has been received by Kamran's roastery team.`,
    });
  });

  return router;
}
