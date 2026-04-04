"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.deleteTask = exports.updateTask = exports.createTask = exports.getTaskById = exports.getTaskStats = exports.getTasks = void 0;
const db_1 = __importDefault(require("../db")); // This path is now correct
const client_1 = require("@prisma/client");
const TASK_PRIORITIES = ['LOW', 'MEDIUM', 'HIGH'];
const getTasks = async (req, res) => {
    try {
        const { status, search, priority, category } = req.query;
        const where = {
            userId: req.user.id,
        };
        if (status && Object.values(client_1.TaskStatus).includes(status)) {
            where['status'] = status;
        }
        if (priority && TASK_PRIORITIES.includes(priority)) {
            where['priority'] = priority;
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
        const tasks = await db_1.default.task.findMany({
            where,
            orderBy: [
                { priority: 'desc' },
                { dueDate: 'asc' },
                { createdAt: 'desc' },
            ],
        });
        res.json(tasks);
    }
    catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};
exports.getTasks = getTasks;
const getTaskStats = async (req, res) => {
    try {
        const userId = req.user.id;
        const [total, completed, inProgress, todo, byPriority] = await Promise.all([
            db_1.default.task.count({ where: { userId } }),
            db_1.default.task.count({ where: { userId, status: client_1.TaskStatus.DONE } }),
            db_1.default.task.count({ where: { userId, status: client_1.TaskStatus.IN_PROGRESS } }),
            db_1.default.task.count({ where: { userId, status: client_1.TaskStatus.TODO } }),
            db_1.default.task.groupBy({
                by: ['priority'],
                where: { userId },
                _count: { id: true },
            }),
        ]);
        const completionRate = total > 0 ? Math.round((completed / total) * 100) : 0;
        const avgProgress = total > 0
            ? Math.round((await db_1.default.task.aggregate({
                where: { userId },
                _avg: { progress: true },
            }))?._avg?.progress || 0)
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
    }
    catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};
exports.getTaskStats = getTaskStats;
const getTaskById = async (req, res) => {
    try {
        const taskId = req.params['id'];
        if (!taskId) {
            return res.status(400).json({ message: 'Task id is required' });
        }
        const task = await db_1.default.task.findFirst({
            where: { id: taskId, userId: req.user.id },
        });
        if (!task)
            return res.status(404).json({ message: 'Task not found' });
        res.json(task);
        return;
    }
    catch (error) {
        res.status(500).json({ message: 'Server error' });
        return;
    }
};
exports.getTaskById = getTaskById;
const createTask = async (req, res) => {
    const { title, description, priority, dueDate, category, tags, progress } = req.body;
    if (!title) {
        return res.status(400).json({ message: 'Title is required' });
    }
    try {
        const task = await db_1.default.task.create({
            data: {
                title,
                description,
                priority: priority || 'MEDIUM',
                dueDate: dueDate ? new Date(dueDate) : null,
                category,
                tags: tags || [],
                progress: progress || 0,
                userId: req.user.id,
            },
        });
        res.status(201).json(task);
        return;
    }
    catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
        return;
    }
};
exports.createTask = createTask;
const updateTask = async (req, res) => {
    const { title, description, status, priority, progress, dueDate, category, tags } = req.body;
    try {
        const taskId = req.params['id'];
        if (!taskId) {
            return res.status(400).json({ message: 'Task id is required' });
        }
        const task = await db_1.default.task.findFirst({
            where: { id: taskId, userId: req.user.id },
        });
        if (!task) {
            return res.status(404).json({ message: 'Task not found' });
        }
        const updatedTask = await db_1.default.task.update({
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
    }
    catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
        return;
    }
};
exports.updateTask = updateTask;
const deleteTask = async (req, res) => {
    try {
        const taskId = req.params['id'];
        if (!taskId) {
            return res.status(400).json({ message: 'Task id is required' });
        }
        const task = await db_1.default.task.findFirst({
            where: { id: taskId, userId: req.user.id },
        });
        if (!task) {
            return res.status(404).json({ message: 'Task not found' });
        }
        await db_1.default.task.delete({
            where: { id: taskId },
        });
        res.json({ message: 'Task removed' });
        return;
    }
    catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
        return;
    }
};
exports.deleteTask = deleteTask;
//# sourceMappingURL=taskController.js.map