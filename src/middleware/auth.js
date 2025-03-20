import HttpError from "../http-error.js";

export const authenticate = authorizeIf(() => true);

export function authorizeIf(predicate) {
    return (req, _res, next) => {
        if (!req.isAuthenticated()) {
            next(new HttpError(401, "Authorization required."));
        } else if (!predicate(req.user)) {
            return next(new HttpError(403, "Access denied."));
        } else {
            next();
        }
    };
}

export function requireNoAuth(req, _res, next) {
    if (req.isAuthenticated()) {
        next(new HttpError(403, "Access denied."));
    } else {
        next();
    }
}
