import { Router, Request, Response } from 'express';

const router = Router();

router.post('/stripe', (req: Request, res: Response) => {
  const sig = req.headers['stripe-signature'];
  // Verify signature and handle event
  console.log('Received Stripe webhook');
  res.json({ received: true });
});

export default router;
