"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.errorHandler = void 0;
const client_1 = require("@prisma/client");
const errors_1 = require("./errors");
const errorHandler = (err, _req, res, _next) => {
    console.error('Error:', err.message);
    if (err instanceof errors_1.HttpError) {
        return res.status(err.statusCode).json({ error: err.message });
    }
    if (err instanceof client_1.Prisma.PrismaClientKnownRequestError) {
        // Handle Prisma's "Record to update not found" error
        if (err.code === 'P2025') {
            return res.status(404).json({ error: 'The requested resource was not found.' });
        }
    }
    // Generic fallback for unexpected errors
    return res.status(500).json({ error: 'An unexpected internal server error occurred.' });
};
exports.errorHandler = errorHandler;
//# sourceMappingURL=errorHandler.js.map