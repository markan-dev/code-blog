import { upload } from "../../app.js";
import { updateSessionLocals } from "../session.js";
import HttpError from "../http-error.js";
import fileUploadConfig from "../config/file-upload.js";
import { authorizeIf, isAdmin } from "./auth.js";
import * as Post from "../models/post.js";

const postUploads = upload.fields([
    { name: "icon", maxCount: 1 },
    { name: "images", maxCount: fileUploadConfig.postImageLimit },
]);

export function isPostOwner(user, postId) {
    const post = Post.findOne({ id: postId });
    return user?.id === post?.authorId;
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
    authorizeIf(
        () => isPostOwner(req.user, req.params.id) || isAdmin(req.user),
    )(req, res, next);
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
