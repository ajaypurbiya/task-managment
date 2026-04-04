import { PrismaClient, TaskStatus, Prisma } from '@prisma/client';
import { CreateTaskInput, UpdateTaskInput } from './task.schema';
import { NotFoundError } from '../error/errors';

const prisma = new PrismaClient();

export const createTask = async (userId: string, input: CreateTaskInput) => {
  const data: Prisma.TaskCreateInput = {
    title: input.title,
    status: input.status ?? TaskStatus.TODO,
    description: input.description ?? null,
    user: {
      connect: {
        id: userId,
      },
    },
  };

  return prisma.task.create({
    data,
  });
};

export const findTasks = async (userId: string, query: { page: number; pageSize: number; status?: TaskStatus; search?: string }) => {
  const { page, pageSize, status, search } = query;
  const skip = (page - 1) * pageSize;

  const where: Prisma.TaskWhereInput = { userId };

  if (status) {
    where.status = status;
  }

  if (search) {
    where.title = {
      contains: search,
      mode: 'insensitive',
    };
  }

  const [tasks, totalTasks] = await prisma.$transaction([
    prisma.task.findMany({ where, skip, take: pageSize }),
    prisma.task.count({ where }),
  ]);

  return { tasks, totalTasks };
};

export const updateTask = async (userId: string, taskId: string, input: UpdateTaskInput) => {
  const existingTask = await prisma.task.findUnique({ where: { id: taskId } });
  if (!existingTask || existingTask.userId !== userId) {
    throw new NotFoundError('Task not found or you do not have permission to update it.');
  }

  const data: Prisma.TaskUpdateInput = {} as Prisma.TaskUpdateInput;
  if (input.title !== undefined) data.title = input.title;
  if (input.description !== undefined) data.description = input.description;
  if (input.status !== undefined) data.status = input.status;

  return prisma.task.update({
    where: { id: taskId },
    data,
  });
};

export const deleteTask = async (userId: string, taskId: string) => {
  const existingTask = await prisma.task.findUnique({ where: { id: taskId } });
  if (!existingTask || existingTask.userId !== userId) {
    throw new NotFoundError('Task not found or you do not have permission to delete it.');
  }

  return prisma.task.delete({
    where: { id: taskId },
  });
};

export const toggleTaskStatus = async (userId:string, taskId: string) => {
  return prisma.$transaction(async (tx) => {
    const task = await tx.task.findFirst({
      where: { id: taskId, userId },
    });

    if (!task) {
      throw new NotFoundError('Task not found or you do not have permission to toggle its status.');
    }

    const newStatus = task.status === TaskStatus.DONE ? TaskStatus.TODO : TaskStatus.DONE;

    return tx.task.update({
      where: { id: taskId },
      data: { status: newStatus },
    });
  });
};