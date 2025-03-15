const { sendResponse } = require("./utils.cjs");

class HttpError extends Error {
    constructor(statusCode, message, isPostError) {
        super(message ?? "Unknown Error");
        this.statusCode = statusCode ?? 500;
        this.isPostError = isPostError;
        this.name = this.constructor.name;
        Error.captureStackTrace(this, this.constructor);
    }
}

function errorResponder(render) {
    return (err, _req, res, next) => {
        if (err) {
            handleError(err, res, render);
        } else {
            next();
        }
    };
}

function handleError(err, res, render) {
    if (err instanceof HttpError) {
        sendHttpError(res, err, render);
    } else {
        console.error(err.stack);
        const internalError = new HttpError(500, "Internal Server Error.");
        sendHttpError(res, internalError, render);
    }
}

function sendHttpError(res, err, render) {
    if (render) {
        const errInfo = {
            statusCode: err.statusCode,
            message: err.message,
            isPostError: err.isPostError,
        };
        res.status(err.statusCode).render("error", errInfo);
    } else {
        sendResponse(res, err.statusCode, { message: err.message });
    }
}

module.exports = {
    HttpError,
    errorResponder,
};
