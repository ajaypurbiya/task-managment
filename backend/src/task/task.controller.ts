import { Response, NextFunction } from 'express';
import { TaskStatus } from '@prisma/client';
import * as taskService from './task.service';
import type { AuthenticatedRequest } from '../error/express';
import { BadRequestError } from '../error/errors';

export const createTaskHandler = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const userId = req.userId;
    if (!userId) {
      throw new BadRequestError('User ID not found in request.');
    }

    const newTask = await taskService.createTask(userId, req.body);
    return res.status(201).json(newTask);
  } catch (error) {
    return next(error);
  }
};

export const getTasksHandler = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const { page = '1', pageSize = '10', status, search } = req.query;

    const pageNumber = parseInt(page as string, 10);
    const pageSizeNumber = parseInt(pageSize as string, 10);

    if (isNaN(pageNumber) || pageNumber < 1) {
      throw new BadRequestError('Invalid page number.');
    }
    if (isNaN(pageSizeNumber) || pageSizeNumber < 1) {
      throw new BadRequestError('Invalid page size.');
    }

    if (status && !Object.values(TaskStatus).includes(status as TaskStatus)) {
      throw new BadRequestError(`Invalid status. Must be one of: ${Object.values(TaskStatus).join(', ')}`);
    }

    const userId = req.userId;
    if (!userId) {
      throw new BadRequestError('User ID not found in request.');
    }

    const filterParams: {
      page: number;
      pageSize: number;
      status?: TaskStatus;
      search?: string;
    } = {
      page: pageNumber,
      pageSize: pageSizeNumber,
      status: status as TaskStatus,
    };

    if (search && typeof search === 'string') {
      filterParams.search = search;
    }

    const { tasks, totalTasks } = await taskService.findTasks(userId, filterParams);

    return res.json({
      data: tasks,
      pagination: {
        total: totalTasks,
        page: pageNumber,
        pageSize: pageSizeNumber,
        totalPages: Math.ceil(totalTasks / pageSizeNumber),
      },
    });
  } catch (error) {
    return next(error);
  }
};

export const updateTaskHandler = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const taskId = req.params['id'];
    if (!taskId) {
      throw new BadRequestError('Task ID is required.');
    }

    const userId = req.userId;
    if (!userId) {
      throw new BadRequestError('User ID not found in request.');
    }

    const updatedTask = await taskService.updateTask(userId, taskId, req.body);
    return res.json(updatedTask);
  } catch (error) {
    return next(error);
  }
};

export const deleteTaskHandler = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const taskId = req.params['id'];
    if (!taskId) {
      throw new BadRequestError('Task ID is required.');
    }

    const userId = req.userId;
    if (!userId) {
      throw new BadRequestError('User ID not found in request.');
    }

    await taskService.deleteTask(userId, taskId);
    return res.status(204).send();
  } catch (error) {
    return next(error);
  }
};

export const toggleTaskStatusHandler = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const taskId = req.params['id'];
    if (!taskId) {
      throw new BadRequestError('Task ID is required.');
    }

    const userId = req.userId;
    if (!userId) {
      throw new BadRequestError('User ID not found in request.');
    }

    const updatedTask = await taskService.toggleTaskStatus(userId, taskId);
    return res.json(updatedTask);
  } catch (error) {
    return next(error);
  }
};