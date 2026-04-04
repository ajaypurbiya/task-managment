import { Request, Response } from 'express';
import prisma from '../db'; // This path is now correct
import { TaskStatus } from '@prisma/client';

const TASK_PRIORITIES = ['LOW', 'MEDIUM', 'HIGH'] as const;
type TaskPriorityValue = (typeof TASK_PRIORITIES)[number];

export const getTasks = async (req: Request, res: Response) => {
  try {
    const { status, search, priority, category } = req.query;

    const where: Record<string, unknown> = {
      userId: req.user!.id,
    };

    if (status && Object.values(TaskStatus).includes(status as TaskStatus)) {
      where['status'] = status as TaskStatus;
    }

    if (priority && TASK_PRIORITIES.includes(priority as TaskPriorityValue)) {
      where['priority'] = priority as TaskPriorityValue;
    }

    if (category && typeof category === 'string') {
      where['category'] = category;
    }

    if (search && typeof search === 'string') {
      where['OR'] = [
        { title: { contains: search, mode: 'insensitive' } },
        { description: { contains: search, mode: 'insensitive' } },
      ];
    }

    const tasks = await prisma.task.findMany({
      where,
      orderBy: [
        { priority: 'desc' },
        { dueDate: 'asc' },
        { createdAt: 'desc' },
      ],
    });
    res.json(tasks);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};

export const getTaskStats = async (req: Request, res: Response) => {
  try {
    const userId = req.user!.id;
    
    const [total, completed, inProgress, todo, byPriority] = await Promise.all([
      prisma.task.count({ where: { userId } }),
      prisma.task.count({ where: { userId, status: TaskStatus.DONE } }),
      prisma.task.count({ where: { userId, status: TaskStatus.IN_PROGRESS } }),
      prisma.task.count({ where: { userId, status: TaskStatus.TODO } }),
      (prisma.task as any).groupBy({
        by: ['priority'],
        where: { userId },
        _count: { id: true },
      }),
    ]);

    const completionRate = total > 0 ? Math.round((completed / total) * 100) : 0;
    const avgProgress = total > 0 
      ? Math.round(
          ((await (prisma.task as any).aggregate({
            where: { userId },
            _avg: { progress: true },
          }))?._avg?.progress as number | null) || 0
        )
      : 0;

    res.json({
      total,
      completed,
      inProgress,
      todo,
      completionRate,
      avgProgress,
      byPriority,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};

export const getTaskById = async (req: Request, res: Response) => {
  try {
    const taskId = req.params['id'];
    if (!taskId) {
      return res.status(400).json({ message: 'Task id is required' });
    }

    const task = await prisma.task.findFirst({
      where: { id: taskId, userId: req.user!.id },
    });
    if (!task) return res.status(404).json({ message: 'Task not found' });
    res.json(task);
    return;
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
    return;
  }
};

export const createTask = async (req: Request, res: Response) => {
  const { title, description, priority, dueDate, category, tags, progress } = req.body;
  if (!title) {
    return res.status(400).json({ message: 'Title is required' });
  }

  try {
    const task = await prisma.task.create({
      data: {
        title,
        description,
        priority: priority || 'MEDIUM',
        dueDate: dueDate ? new Date(dueDate) : null,
        category,
        tags: tags || [],
        progress: progress || 0,
        userId: req.user!.id,
      },
    });
    res.status(201).json(task);
    return;
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
    return;
  }
};

export const updateTask = async (req: Request, res: Response) => {
  const { title, description, status, priority, progress, dueDate, category, tags } = req.body;

  try {
    const taskId = req.params['id'];
    if (!taskId) {
      return res.status(400).json({ message: 'Task id is required' });
    }

    const task = await prisma.task.findFirst({
      where: { id: taskId, userId: req.user!.id },
    });

    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }

    const updatedTask = await prisma.task.update({
      where: { id: taskId },
      data: {
        title,
        description,
        status,
        priority,
        progress,
        dueDate: dueDate ? new Date(dueDate) : null,
        category,
        tags,
      },
    });
    res.json(updatedTask);
    return;
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
    return;
  }
};

export const deleteTask = async (req: Request, res: Response) => {
  try {
    const taskId = req.params['id'];
    if (!taskId) {
      return res.status(400).json({ message: 'Task id is required' });
    }

    const task = await prisma.task.findFirst({
      where: { id: taskId, userId: req.user!.id },
    });

    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }

    await prisma.task.delete({
      where: { id: taskId },
    });

    res.json({ message: 'Task removed' });
    return;
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
    return;
  }
};
