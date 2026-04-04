"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.validate = void 0;
const zod_1 = require("zod");
const errors_1 = require("../error/errors");
const validate = (schema) => (req, _res, next) => {
    try {
        schema.parse({
            body: req.body,
            query: req.query,
            params: req.params,
        });
        next();
    }
    catch (error) {
        if (error instanceof zod_1.ZodError) {
            // Combine all Zod issues into a single error message
            const errorMessage = error.errors.map((e) => e.message).join(', ');
            return next(new errors_1.BadRequestError(errorMessage));
        }
        next(error);
    }
};
exports.validate = validate;
//# sourceMappingURL=validate.js.map