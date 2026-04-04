"use strict";
// src/error/errors.ts
Object.defineProperty(exports, "__esModule", { value: true });
exports.NotFoundError = exports.UnauthorizedError = exports.BadRequestError = exports.HttpError = void 0;
// Base class for HTTP-related errors
class HttpError extends Error {
    statusCode;
    constructor(message, statusCode = 500) {
        super(message);
        this.statusCode = statusCode;
        Object.setPrototypeOf(this, HttpError.prototype); // Proper inheritance in TypeScript
    }
}
exports.HttpError = HttpError;
// Specific error for bad requests (e.g., validation failures)
class BadRequestError extends HttpError {
    constructor(message = 'Bad Request') {
        super(message, 400);
        Object.setPrototypeOf(this, BadRequestError.prototype);
    }
}
exports.BadRequestError = BadRequestError;
// Specific error for authentication issues
class UnauthorizedError extends HttpError {
    constructor(message = 'Unauthorized') {
        super(message, 401);
        Object.setPrototypeOf(this, UnauthorizedError.prototype);
    }
}
exports.UnauthorizedError = UnauthorizedError;
// Specific error for when a resource is not found
class NotFoundError extends HttpError {
    constructor(message = 'Not Found') {
        super(message, 404);
        Object.setPrototypeOf(this, NotFoundError.prototype);
    }
}
exports.NotFoundError = NotFoundError;
//# sourceMappingURL=errors.js.map