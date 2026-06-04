import { Router } from 'express';
import { createProject, getProjects, getProject } from '../controllers/projectController';
import { authenticate } from '../middleware/authMiddleware';

const router = Router();

router.use(authenticate);
router.post('/', createProject);
router.get('/', getProjects);
router.get('/:id', getProject);

export default router;
