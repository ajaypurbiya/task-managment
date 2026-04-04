"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.protect = void 0;
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const db_1 = __importDefault(require("../db"));
const protect = async (req, res, next) => {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return res.status(401).json({ message: 'Not authorized, no token' });
    }
    const secret = process.env['JWT_ACCESS_SECRET'];
    if (!secret) {
        return res.status(500).json({ message: 'JWT secret is not configured' });
    }
    try {
        const token = authHeader.split(' ')[1];
        if (!token) {
            return res.status(401).json({ message: 'Not authorized, no token' });
        }
        const decoded = jsonwebtoken_1.default.verify(token, secret);
        const user = await db_1.default.user.findUnique({
            where: { id: decoded.userId },
            select: { id: true },
        });
        if (!user) {
            return res.status(401).json({ message: 'Not authorized, user not found' });
        }
        req.user = user;
        next();
    }
    catch {
        return res.status(401).json({ message: 'Not authorized, token failed' });
    }
};
exports.protect = protect;
//# sourceMappingURL=authMiddleware.js.map