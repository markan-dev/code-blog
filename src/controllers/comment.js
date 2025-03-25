import HttpError from "../http-error.js";
import * as Comment from "../models/comment.js";
import * as Post from "../models/post.js";
import { sendResponse } from "../utils.js";

export async function commentAddPost(req, res, next) {
    const postId = req.body.postId;
    if (!Post.findOne({ id: postId })) {
        next(new HttpError(`Post with ID: ${postId} not found.`));
    } else {
        await Comment.create({ ...req.body, authorId: req.user.id });
        sendResponse(res, 201);
    }
}

export async function commentDeletePost(req, res) {
    const id = req.params.id;
    const { affectedRows } = await Comment.deleteif({ id });
    if (affectedRows > 0) {
        sendResponse(res, 204);
    } else {
        next(new HttpError(404, `Comment with ID: ${id} not found.`));
    }
}
