import { Router } from 'express';
import { getSubscriptionStatus, createCheckoutSession } from '../controllers/subscriptionController';
import { authenticate } from '../middleware/authMiddleware';

const router = Router();

router.use(authenticate);
router.get('/status', getSubscriptionStatus);
router.post('/checkout', createCheckoutSession);

export default router;
