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
    res.locals.session = req.session?.locals;
    next();
}

function updateSessionLocals(req, locals) {
    req.session ??= {};
    req.session.locals ??= {};
    Object.assign(req.session.locals, locals);
}

module.exports = {
    sendResponse,
    addPathInfo,
    updateSessionLocals,
    attachSessionLocals,
};
