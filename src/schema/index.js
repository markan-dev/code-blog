import { validationResult } from "express-validator";
import { checkSchema } from "express-validator";
import HttpError from "../http-error.js";

function createErrorMessage(errors) {
    return errors
        .array({ onlyFirstError: true })
        .map((e) => e.msg)
        .join("<br>");
}

export function useSchema(schema) {
    return async (req, _res, next) => {
        await checkSchema(schema).run(req);
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            next(new HttpError(400, createErrorMessage(errors)));
        } else {
            next();
        }
    };
}
