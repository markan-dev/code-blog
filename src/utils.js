import path from "path";
import dirsConfig from "./config/dirs.js";
import { readdir } from "fs/promises";

const jsFileRegExp = /\.c|m?js$/;

export function sendResponse(res, statusCode, json) {
    res.status(statusCode);
    if (json) {
        res.json(json);
    } else {
        res.end();
    }
}

export function addPathInfo(req, res, next) {
    res.locals.currentPath = req.originalUrl;
    next();
}

export function createPublicFilePath(file) {
    return path.join("/", dirsConfig.uploads, file.filename);
}

export async function importDir(dir) {
    const dirContent = await readdir(dir);
    return await Promise.all(
        dirContent
            .filter((f) => jsFileRegExp.test(f))
            .map(async (f) => await import(path.join(dir, f))),
    );
}
