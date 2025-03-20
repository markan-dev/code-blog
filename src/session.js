function initializeSession(req) {
    req.session ??= {};
    req.session.locals ??= {};
}

export function attachSessionLocals(req, res, next) {
    initializeSession(req);
    res.locals.session = req.session.locals;
    next();
}

export function updateSessionLocals(req, locals) {
    initializeSession(req);
    Object.assign(req.session.locals, locals);
}
