export default class HttpError extends Error {
    constructor(statusCode, message, isPostError) {
        super(message ?? "Unknown Error");
        this.statusCode = statusCode ?? 500;
        this.isPostError = isPostError;
        this.name = this.constructor.name;
        Error.captureStackTrace(this, this.constructor);
    }
}
