import { Response } from 'express';
import { AuthRequest } from '../middleware/authMiddleware';

export const getSubscriptionStatus = async (req: AuthRequest, res: Response) => {
  res.json({ tier: 'FREE', status: 'active' });
};

export const createCheckoutSession = async (req: AuthRequest, res: Response) => {
  res.json({ url: 'https://checkout.stripe.com/...' });
};
