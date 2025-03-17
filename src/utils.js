function sendResponse(res, statusCode, json) {
    res.status(statusCode);
    if (json) {
        res.json(json);
    } else {
        res.end();
    }
}

function addPathInfo(req, res, next) {
    res.locals.currentPath = req.originalUrl;
    next();
}

function attachSessionLocals(req, res, next) {
    initializeSession(req);
    res.locals.session = req.session.locals;
    next();
}

function initializeSession(req) {
    req.session ??= {};
    req.session.locals ??= {};
}

function updateSessionLocals(req, locals) {
    initializeSession(req);
    Object.assign(req.session.locals, locals);
}

export { sendResponse, addPathInfo, updateSessionLocals, attachSessionLocals };
