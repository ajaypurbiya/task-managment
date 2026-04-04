"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.validate = void 0;
const zod_1 = require("zod");
const errors_1 = require("./error/errors");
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
        const message = error instanceof zod_1.ZodError ? error.errors.map((e) => `${e.path.join('.')}: ${e.message}`).join(', ') : 'Validation Error';
        next(new errors_1.BadRequestError(message));
    }
};
exports.validate = validate;
//# sourceMappingURL=validate.js.map