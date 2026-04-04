"use strict";
// src/middleware/auth.middleware.ts
Object.defineProperty(exports, "__esModule", { value: true });
exports.authenticate = void 0;
const errors_1 = require("../error/errors");
const jwt_1 = require("../services/jwt");
const authenticate = (req, _res, next) => {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return next(new errors_1.UnauthorizedError('No token provided or invalid format.'));
    }
    const token = authHeader.split(' ')[1];
    try {
        const payload = (0, jwt_1.verifyAccessToken)(token);
        // The payload should contain user information, like the user ID.
        // Here we assume it has a 'sub' (subject) claim with the user ID.
        req.userId = payload.sub ?? undefined;
        next();
    }
    catch (error) {
        // This will catch expired tokens or invalid signatures
        return next(new errors_1.UnauthorizedError('Invalid or expired token.'));
    }
};
exports.authenticate = authenticate;
//# sourceMappingURL=auth.middleware.js.map