import HttpError from "../http-error.js";

export const authenticate = authorizeIf(() => true);

export function authorizeIf(predicate) {
    return (req, res, next) => {
        if (!req.isAuthenticated()) {
            res.render("user/log-in", {
                disableDefaultTitle: true,
                disableNavbar: true,
            });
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
