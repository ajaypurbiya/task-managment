"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getTasksSchema = exports.updateTaskSchema = exports.createTaskSchema = void 0;
// src/schemas/tasks.schema.ts
const zod_1 = require("zod");
const client_1 = require("@prisma/client");
exports.createTaskSchema = zod_1.z.object({
    body: zod_1.z.object({
        title: zod_1.z.string().min(1, 'Title is required'),
        description: zod_1.z.string().optional(),
    }),
});
exports.updateTaskSchema = zod_1.z.object({
    body: zod_1.z.object({
        title: zod_1.z.string().min(1).optional(),
        description: zod_1.z.string().optional(),
        status: zod_1.z.nativeEnum(client_1.TaskStatus).optional(),
    }),
});
exports.getTasksSchema = zod_1.z.object({
    query: zod_1.z.object({
        page: zod_1.z.string().optional(),
        limit: zod_1.z.string().optional(),
        status: zod_1.z.nativeEnum(client_1.TaskStatus).optional(),
        search: zod_1.z.string().optional(),
    }),
});
//# sourceMappingURL=tasks.schema.js.map