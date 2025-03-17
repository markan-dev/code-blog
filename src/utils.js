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

export { sendResponse, addPathInfo };
