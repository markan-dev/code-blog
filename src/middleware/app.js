import { sendResponse } from "../utils.js";
import HttpError from "../http-error.js";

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

function handleError(err, res, render) {
    if (err instanceof HttpError) {
        sendHttpError(res, err, render);
    } else {
        console.error(err.stack);
        const internalError = new HttpError(500, "Internal Server Error.");
        sendHttpError(res, internalError, render);
    }
}

export function addPathInfo(req, res, next) {
    res.locals.currentPath = req.originalUrl;
    next();
}

export function notFound(_req, _res, next) {
    next(new HttpError(404, "Page not found."));
}

export function catchAll(err, req, res, _next) {
    handleError(err, res, req.method === "GET");
}
