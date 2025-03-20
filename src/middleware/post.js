import { upload } from "../../app.js";
import { updateSessionLocals } from "../session.js";
import HttpError from "../http-error.js";
import fileUploadConfig from "../config/file-upload.js";
import { authorizeIf } from "./auth.js";

const postUploads = upload.fields([
    { name: "icon", maxCount: 1 },
    { name: "images", maxCount: fileUploadConfig.postImageLimit },
]);

export function canEditPost(req) {
    return req.user?.id === req.params.id || req.user?.permissionLevel > 1;
}

export function updatePostListPath(req, _res, next) {
    updateSessionLocals(req, { postListPath: req.originalUrl });
    next();
}

export function throwPostNotFoundError(req, _res, next) {
    const { id } = req.params;
    next(new HttpError(404, `Post with ID: ${id} not found.`, true));
}

export function authPostOwnerAndAdmin(req, res, next) {
    authorizeIf(() => canEditPost(req))(req, res, next);
}

export function handleUpload(req, res, next) {
    postUploads(req, res, (err) => {
        if (err) {
            next(err);
        } else {
            next();
        }
    });
}
