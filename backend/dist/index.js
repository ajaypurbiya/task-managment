"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const dotenv_1 = __importDefault(require("dotenv"));
const cors_1 = __importDefault(require("cors"));
const morgan_1 = __importDefault(require("morgan"));
const cookie_parser_1 = __importDefault(require("cookie-parser"));
const http_errors_1 = require("http-errors");
const authRoutes_1 = __importDefault(require("./routes/authRoutes"));
const taskRoutes_1 = __importDefault(require("./routes/taskRoutes"));
dotenv_1.default.config();
const app = (0, express_1.default)();
const DEFAULT_PORT = 5001; // A less common port to avoid conflicts
const PORT = Number(process.env['BACKEND_PORT']) || DEFAULT_PORT;
const portSource = process.env['BACKEND_PORT'] ? '.env (BACKEND_PORT)' : 'default';
// Middleware
app.use((0, cors_1.default)({
    origin: [
        process.env['FRONTEND_URL'] || 'http://localhost:3001',
        'http://localhost:3000',
        'http://localhost:3001',
        'http://localhost:3002',
        'http://localhost:3003',
    ],
    credentials: true,
}));
app.use((0, morgan_1.default)('dev'));
app.use(express_1.default.json());
app.use(express_1.default.urlencoded({ extended: false }));
app.use((0, cookie_parser_1.default)());
// Root endpoint for health check
// Root endpoint for health check
app.get('/', (_req, res) => {
    res.status(200).json({ message: 'Task Management API is up and running!' });
});
// API Routes
app.use('/api/auth', authRoutes_1.default);
app.use('/api/tasks', taskRoutes_1.default);
// Improved Error Handling
app.use((err, _req, res, _next) => {
    console.error(err.stack);
    if ((0, http_errors_1.isHttpError)(err)) {
        return res.status(err.status).json({ message: err.message });
    }
    return res.status(500).json({ message: 'Something went wrong!' });
});
app.listen(PORT, () => {
    console.log(`Server running in ${process.env['NODE_ENV'] || 'development'} mode on http://localhost:${PORT} (port from ${portSource})`);
});
//# sourceMappingURL=index.js.map