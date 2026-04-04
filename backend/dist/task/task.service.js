"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.toggleTaskStatus = exports.deleteTask = exports.updateTask = exports.findTasks = exports.createTask = void 0;
const client_1 = require("@prisma/client");
const errors_1 = require("../error/errors");
const prisma = new client_1.PrismaClient();
const createTask = async (userId, input) => {
    const data = {
        title: input.title,
        status: input.status ?? client_1.TaskStatus.TODO,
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
exports.createTask = createTask;
const findTasks = async (userId, query) => {
    const { page, pageSize, status, search } = query;
    const skip = (page - 1) * pageSize;
    const where = { userId };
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
exports.findTasks = findTasks;
const updateTask = async (userId, taskId, input) => {
    const existingTask = await prisma.task.findUnique({ where: { id: taskId } });
    if (!existingTask || existingTask.userId !== userId) {
        throw new errors_1.NotFoundError('Task not found or you do not have permission to update it.');
    }
    const data = {};
    if (input.title !== undefined)
        data.title = input.title;
    if (input.description !== undefined)
        data.description = input.description;
    if (input.status !== undefined)
        data.status = input.status;
    return prisma.task.update({
        where: { id: taskId },
        data,
    });
};
exports.updateTask = updateTask;
const deleteTask = async (userId, taskId) => {
    const existingTask = await prisma.task.findUnique({ where: { id: taskId } });
    if (!existingTask || existingTask.userId !== userId) {
        throw new errors_1.NotFoundError('Task not found or you do not have permission to delete it.');
    }
    return prisma.task.delete({
        where: { id: taskId },
    });
};
exports.deleteTask = deleteTask;
const toggleTaskStatus = async (userId, taskId) => {
    return prisma.$transaction(async (tx) => {
        const task = await tx.task.findFirst({
            where: { id: taskId, userId },
        });
        if (!task) {
            throw new errors_1.NotFoundError('Task not found or you do not have permission to toggle its status.');
        }
        const newStatus = task.status === client_1.TaskStatus.DONE ? client_1.TaskStatus.TODO : client_1.TaskStatus.DONE;
        return tx.task.update({
            where: { id: taskId },
            data: { status: newStatus },
        });
    });
};
exports.toggleTaskStatus = toggleTaskStatus;
//# sourceMappingURL=task.service.js.map