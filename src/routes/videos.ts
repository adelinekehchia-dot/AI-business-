import { Router } from 'express';
import { createVideo, getVideos } from '../controllers/videoController';
import { authenticate } from '../middleware/authMiddleware';

const router = Router();

router.use(authenticate);
router.post('/', createVideo);
router.get('/', getVideos);

export default router;
