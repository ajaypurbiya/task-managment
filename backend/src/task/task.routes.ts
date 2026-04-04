import { Router } from 'express';
import * as taskController from './task.controller';
import { validate } from '../validate';
import { createTaskSchema, updateTaskSchema } from './task.schema';
import { authenticateUser } from '../middleware/authenticateUser';

const router = Router();

router.use(authenticateUser);

router.post('/', validate(createTaskSchema), taskController.createTaskHandler);
router.get('/', taskController.getTasksHandler);
router.patch('/:id', validate(updateTaskSchema), taskController.updateTaskHandler);
router.delete('/:id', taskController.deleteTaskHandler);
router.patch('/:id/toggle', taskController.toggleTaskStatusHandler);

export default router;