import express, { Express, Request, Response, NextFunction } from 'express';
import dotenv from 'dotenv';
import cors from 'cors';
import morgan from 'morgan';
import cookieParser from 'cookie-parser';
import { isHttpError } from 'http-errors';

import authRoutes from './routes/authRoutes';
import taskRoutes from './routes/taskRoutes';

dotenv.config();

const app: Express = express();
const DEFAULT_PORT = 5001; // A less common port to avoid conflicts
const PORT = Number(process.env['BACKEND_PORT']) || DEFAULT_PORT;
const portSource = process.env['BACKEND_PORT'] ? '.env (BACKEND_PORT)' : 'default';

// Middleware
app.use(cors({
    origin: [
      process.env['FRONTEND_URL'] || 'http://localhost:3001',
      'http://localhost:3000',
      'http://localhost:3001',
      'http://localhost:3002',
      'http://localhost:3003',
    ],
    credentials: true,
}));
app.use(morgan('dev'));
app.use(express.json());
app.use(express.urlencoded({ extended: false }));
app.use(cookieParser());

// Root endpoint for health check
// Root endpoint for health check
app.get('/', (_req: Request, res: Response) => {
    res.status(200).json({ message: 'Task Management API is up and running!' });
});


// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/tasks', taskRoutes);

// Improved Error Handling
app.use((err: Error, _req: Request, res: Response, _next: NextFunction) => {
    console.error(err.stack);

    if (isHttpError(err)) {
        return res.status(err.status).json({ message: err.message });
    }

    return res.status(500).json({ message: 'Something went wrong!' });
});

app.listen(PORT, () => {
  console.log(`Server running in ${process.env['NODE_ENV'] || 'development'} mode on http://localhost:${PORT} (port from ${portSource})`);
});