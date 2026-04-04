// src/routes/tasks.routes.ts
import { Router } from 'express';
import { getTasks, createTask, getTaskById, updateTask, deleteTask, toggleTaskStatus } from '../controllers/tasks.controller';
import { authenticate } from '../middleware/auth.middleware';

const router = Router();

// Apply authentication middleware to all task routes
router.use(authenticate);

router.get('/', getTasks);
router.post('/', createTask);
router.get('/:id', getTaskById);
router.patch('/:id', updateTask);
router.delete('/:id', deleteTask);
router.patch('/:id/toggle', toggleTaskStatus);

export default router;