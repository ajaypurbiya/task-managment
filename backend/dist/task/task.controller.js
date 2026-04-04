"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.toggleTaskStatusHandler = exports.deleteTaskHandler = exports.updateTaskHandler = exports.getTasksHandler = exports.createTaskHandler = void 0;
const client_1 = require("@prisma/client");
const taskService = __importStar(require("./task.service"));
const errors_1 = require("../error/errors");
const createTaskHandler = async (req, res, next) => {
    try {
        const userId = req.userId;
        if (!userId) {
            throw new errors_1.BadRequestError('User ID not found in request.');
        }
        const newTask = await taskService.createTask(userId, req.body);
        return res.status(201).json(newTask);
    }
    catch (error) {
        return next(error);
    }
};
exports.createTaskHandler = createTaskHandler;
const getTasksHandler = async (req, res, next) => {
    try {
        const { page = '1', pageSize = '10', status, search } = req.query;
        const pageNumber = parseInt(page, 10);
        const pageSizeNumber = parseInt(pageSize, 10);
        if (isNaN(pageNumber) || pageNumber < 1) {
            throw new errors_1.BadRequestError('Invalid page number.');
        }
        if (isNaN(pageSizeNumber) || pageSizeNumber < 1) {
            throw new errors_1.BadRequestError('Invalid page size.');
        }
        if (status && !Object.values(client_1.TaskStatus).includes(status)) {
            throw new errors_1.BadRequestError(`Invalid status. Must be one of: ${Object.values(client_1.TaskStatus).join(', ')}`);
        }
        const userId = req.userId;
        if (!userId) {
            throw new errors_1.BadRequestError('User ID not found in request.');
        }
        const filterParams = {
            page: pageNumber,
            pageSize: pageSizeNumber,
            status: status,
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
    }
    catch (error) {
        return next(error);
    }
};
exports.getTasksHandler = getTasksHandler;
const updateTaskHandler = async (req, res, next) => {
    try {
        const taskId = req.params['id'];
        if (!taskId) {
            throw new errors_1.BadRequestError('Task ID is required.');
        }
        const userId = req.userId;
        if (!userId) {
            throw new errors_1.BadRequestError('User ID not found in request.');
        }
        const updatedTask = await taskService.updateTask(userId, taskId, req.body);
        return res.json(updatedTask);
    }
    catch (error) {
        return next(error);
    }
};
exports.updateTaskHandler = updateTaskHandler;
const deleteTaskHandler = async (req, res, next) => {
    try {
        const taskId = req.params['id'];
        if (!taskId) {
            throw new errors_1.BadRequestError('Task ID is required.');
        }
        const userId = req.userId;
        if (!userId) {
            throw new errors_1.BadRequestError('User ID not found in request.');
        }
        await taskService.deleteTask(userId, taskId);
        return res.status(204).send();
    }
    catch (error) {
        return next(error);
    }
};
exports.deleteTaskHandler = deleteTaskHandler;
const toggleTaskStatusHandler = async (req, res, next) => {
    try {
        const taskId = req.params['id'];
        if (!taskId) {
            throw new errors_1.BadRequestError('Task ID is required.');
        }
        const userId = req.userId;
        if (!userId) {
            throw new errors_1.BadRequestError('User ID not found in request.');
        }
        const updatedTask = await taskService.toggleTaskStatus(userId, taskId);
        return res.json(updatedTask);
    }
    catch (error) {
        return next(error);
    }
};
exports.toggleTaskStatusHandler = toggleTaskStatusHandler;
//# sourceMappingURL=task.controller.js.map