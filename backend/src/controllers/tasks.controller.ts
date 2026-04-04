// src/controllers/tasks.controller.ts
import { Request, Response, NextFunction } from 'express';

export const getTasks = async (_req: Request, res: Response, next: NextFunction) => {
  try {
    // TODO: Implement get tasks logic (pagination, filtering, searching)
    res.status(200).json({ message: 'Tasks fetched. (Not Implemented)' });
  } catch (error) {
    next(error);
  }
};

export const createTask = async (_req: Request, res: Response, next: NextFunction) => {
  try {
    // TODO: Implement create task logic
    res.status(201).json({ message: 'Task created. (Not Implemented)' });
  } catch (error) {
    next(error);
  }
};

export const getTaskById = async (req: Request, res: Response, next: NextFunction) => {
  try {
    // TODO: Implement get task by ID logic
    res.status(200).json({ message: `Task ${req.params['id']} fetched. (Not Implemented)` });
  } catch (error) {
    next(error);
  }
};

export const updateTask = async (req: Request, res: Response, next: NextFunction) => {
  try {
    // TODO: Implement update task logic
    res.status(200).json({ message: `Task ${req.params['id']} updated. (Not Implemented)` });
  } catch (error) {
    next(error);
  }
};

export const deleteTask = async (req: Request, res: Response, next: NextFunction) => {
  try {
    // TODO: Implement delete task logic
    res.status(200).json({ message: `Task ${req.params['id']} deleted. (Not Implemented)` });
  } catch (error) {
    next(error);
  }
};

export const toggleTaskStatus = async (req: Request, res: Response, next: NextFunction) => {
  try {
    // TODO: Implement toggle task status logic
    res.status(200).json({ message: `Task ${req.params['id']} status toggled. (Not Implemented)` });
  } catch (error) {
    next(error);
  }
};