"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getMe = exports.logout = exports.refreshToken = exports.login = exports.register = void 0;
const bcryptjs_1 = __importDefault(require("bcryptjs"));
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const db_1 = __importDefault(require("../db")); // This path is now correct
const crypto_1 = require("crypto");
const http_errors_1 = __importDefault(require("http-errors"));
const generateAccessToken = (userId) => {
    const secret = process.env['JWT_ACCESS_SECRET'];
    if (!secret) {
        throw (0, http_errors_1.default)(500, 'JWT Access Secret is not defined.');
    }
    return jsonwebtoken_1.default.sign({ userId }, secret, { expiresIn: '15m' });
};
const generateRefreshToken = (userId, jti) => {
    const secret = process.env['JWT_REFRESH_SECRET'];
    if (!secret) {
        throw (0, http_errors_1.default)(500, 'JWT Refresh Secret is not defined.');
    }
    return jsonwebtoken_1.default.sign({ userId, jti }, secret, { expiresIn: '7d' });
};
const addRefreshTokenToWhitelist = ({ jti, refreshToken, userId, }) => {
    const hashedToken = (0, crypto_1.createHash)('sha256').update(refreshToken).digest('hex');
    return db_1.default.refreshToken.create({
        data: {
            id: jti,
            hashedToken: hashedToken,
            userId,
        },
    });
};
const register = async (req, res, next) => {
    const { email, password, name } = req.body;
    if (!email || !password) {
        return next((0, http_errors_1.default)(400, 'Email and password are required'));
    }
    try {
        const existingUser = await db_1.default.user.findUnique({ where: { email } });
        if (existingUser) {
            return next((0, http_errors_1.default)(409, 'User with this email already exists.'));
        }
        const hashedPassword = await bcryptjs_1.default.hash(password, 10);
        const user = await db_1.default.user.create({
            data: { email, password: hashedPassword, name },
        });
        const jti = (0, crypto_1.randomUUID)();
        const accessToken = generateAccessToken(user.id);
        const refreshToken = generateRefreshToken(user.id, jti);
        await addRefreshTokenToWhitelist({ jti, refreshToken, userId: user.id });
        res.cookie('refreshToken', refreshToken, {
            httpOnly: true,
            secure: process.env['NODE_ENV'] === 'production',
            sameSite: 'strict',
            maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
        });
        res.status(201).json({
            accessToken,
            user: { id: user.id, email: user.email, name: user.name },
        });
    }
    catch (error) {
        next(error);
    }
};
exports.register = register;
const login = async (req, res, next) => {
    const { email, password } = req.body;
    if (!email || !password) {
        return next((0, http_errors_1.default)(400, 'Email and password are required'));
    }
    try {
        const user = await db_1.default.user.findUnique({
            where: { email },
        });
        if (!user || !(await bcryptjs_1.default.compare(password, user.password))) {
            return next((0, http_errors_1.default)(401, 'Invalid credentials'));
        }
        const jti = (0, crypto_1.randomUUID)();
        const accessToken = generateAccessToken(user.id);
        const refreshToken = generateRefreshToken(user.id, jti);
        await addRefreshTokenToWhitelist({ jti, refreshToken, userId: user.id });
        res.cookie('refreshToken', refreshToken, {
            httpOnly: true,
            secure: process.env['NODE_ENV'] === 'production',
            sameSite: 'strict',
            maxAge: 7 * 24 * 60 * 60 * 1000,
        });
        res.json({
            accessToken,
            user: { id: user.id, email: user.email, name: user.name },
        });
    }
    catch (error) {
        next(error);
    }
};
exports.login = login;
const refreshToken = async (req, res, next) => {
    const { refreshToken } = req.cookies;
    if (!refreshToken) {
        return next((0, http_errors_1.default)(401, 'No refresh token provided'));
    }
    const secret = process.env['JWT_REFRESH_SECRET'];
    if (!secret) {
        return next((0, http_errors_1.default)(500, 'JWT Refresh Secret is not defined.'));
    }
    try {
        const payload = jsonwebtoken_1.default.verify(refreshToken, secret);
        const savedToken = await db_1.default.refreshToken.findUnique({
            where: { id: payload.jti },
        });
        if (!savedToken || savedToken.revoked) {
            return next((0, http_errors_1.default)(401, 'Unauthorized'));
        }
        // Hash the incoming token and compare it to the stored hash for added security.
        const hashedToken = (0, crypto_1.createHash)('sha256').update(refreshToken).digest('hex');
        if (hashedToken !== savedToken.hashedToken) {
            return next((0, http_errors_1.default)(401, 'Unauthorized'));
        }
        const accessToken = generateAccessToken(payload.userId);
        res.json({ accessToken });
    }
    catch (error) {
        next((0, http_errors_1.default)(401, 'Unauthorized'));
    }
};
exports.refreshToken = refreshToken;
const logout = async (req, res, next) => {
    try {
        const { refreshToken } = req.cookies;
        if (!refreshToken) {
            return res.sendStatus(204); // No content
        }
        const secret = process.env['JWT_REFRESH_SECRET'];
        if (!secret) {
            return next((0, http_errors_1.default)(500, 'JWT Refresh Secret is not defined.'));
        }
        const payload = jsonwebtoken_1.default.verify(refreshToken, secret);
        await db_1.default.refreshToken.updateMany({
            where: { id: payload.jti },
            data: { revoked: true },
        });
        res.clearCookie('refreshToken');
        res.status(200).json({ message: 'Logged out successfully' });
    }
    catch (error) {
        next((0, http_errors_1.default)(401, 'Unauthorized'));
    }
};
exports.logout = logout;
const getMe = async (req, res, next) => {
    if (!req.user) {
        return next((0, http_errors_1.default)(401, 'Not authorized'));
    }
    try {
        const user = await db_1.default.user.findUnique({
            where: { id: req.user.id },
            select: { id: true, email: true, name: true },
        });
        if (!user) {
            return next((0, http_errors_1.default)(404, 'User not found'));
        }
        res.json(user);
    }
    catch (error) {
        next(error);
    }
};
exports.getMe = getMe;
//# sourceMappingURL=authController.js.map