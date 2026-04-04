"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.updateTaskSchema = exports.createTaskSchema = void 0;
const zod_1 = require("zod");
const client_1 = require("@prisma/client");
exports.createTaskSchema = zod_1.z.object({
    body: zod_1.z.object({
        title: zod_1.z.string({ required_error: 'Title is required' }).min(1, 'Title cannot be empty'),
        description: zod_1.z.string().optional(),
        status: zod_1.z.nativeEnum(client_1.TaskStatus).optional(),
    }),
});
exports.updateTaskSchema = zod_1.z.object({
    body: zod_1.z.object({
        title: zod_1.z.string().min(1, 'Title cannot be empty').optional(),
        description: zod_1.z.string().optional(),
        status: zod_1.z.nativeEnum(client_1.TaskStatus).optional(),
    }).refine(data => Object.keys(data).length > 0, {
        message: 'Request body must contain at least one field to update',
    }),
});
//# sourceMappingURL=task.schema.js.map