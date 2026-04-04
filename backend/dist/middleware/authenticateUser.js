"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.authenticateUser = void 0;
const errors_1 = require("../error/errors");
const authenticateUser = (req, _res, next) => {
    const userId = req.headers['x-user-id'];
    if (!userId) {
        return next(new errors_1.UnauthorizedError('Authentication required. Please provide x-user-id header.'));
    }
    req.userId = userId;
    next();
};
exports.authenticateUser = authenticateUser;
//# sourceMappingURL=authenticateUser.js.map