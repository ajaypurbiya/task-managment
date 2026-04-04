"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
// src/routes/tasks.routes.ts
const express_1 = require("express");
const tasks_controller_1 = require("../controllers/tasks.controller");
const auth_middleware_1 = require("../middleware/auth.middleware");
const router = (0, express_1.Router)();
// Apply authentication middleware to all task routes
router.use(auth_middleware_1.authenticate);
router.get('/', tasks_controller_1.getTasks);
router.post('/', tasks_controller_1.createTask);
router.get('/:id', tasks_controller_1.getTaskById);
router.patch('/:id', tasks_controller_1.updateTask);
router.delete('/:id', tasks_controller_1.deleteTask);
router.patch('/:id/toggle', tasks_controller_1.toggleTaskStatus);
exports.default = router;
//# sourceMappingURL=tasks.routes.js.map