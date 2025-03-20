import { upload } from "../../app.js";
import { updateSessionLocals } from "../session.js";
import { HttpError } from "../error.js";
import fileUploadConfig from "../config/file-upload.js";

const postUploads = upload.fields([
    { name: "icon", maxCount: 1 },
    { name: "images", maxCount: fileUploadConfig.postImageLimit },
]);

export function updatePostListPath(req, _res, next) {
    updateSessionLocals(req, { postListPath: req.originalUrl });
    next();
}

export function throwPostNotFoundError(req, _res, next) {
    const { id } = req.params;
    next(new HttpError(404, `Post with ID: ${id} not found.`, true));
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
