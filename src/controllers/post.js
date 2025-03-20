import { sendResponse } from "../utils.js";
import * as Post from "../models/post.js";
import { canEditPost } from "../middleware/post.js";

export function postListGet(req, res) {
    res.render("post/list", {
        renderAddForm: true,
        title: "Your posts",
        posts: Post.find({ authorId: req.user.id }),
    });
}

export function postExploreGet(_req, res) {
    res.render("post/list", {
        title: "Explore code editors",
        posts: Post.getAll(),
    });
}

export function postCreateGet(_req, res) {
    res.render("post/create");
}

export function postDetailsGet(req, res, next) {
    const post = Post.findOne({ id: req.params.id });
    if (post) {
        const renderEditButtons = canEditPost(req);
        res.render("post/details", { ...post, renderEditButtons });
    } else {
        next();
    }
}

export function postEditGet(req, res, next) {
    const post = Post.findOne({ id: req.params.id });
    if (post) {
        res.render("post/edit", post);
    } else {
        next();
    }
}

export async function postCreatePost(req, res) {
    const { insertId } = await Post.create({
        ...req.body,
        authorId: req.user.id,
    });
    sendResponse(res, 201, { id: insertId });
}

export async function postEditPut(req, res, next) {
    const { affectedRows } = await Post.updateById(req.params.id, {
        ...req.body,
    });
    if (affectedRows > 0) {
        sendResponse(res, 204);
    } else {
        next();
    }
}

export async function postDeleteDelete(req, res, next) {
    const { affectedRows } = await Post.deleteById(req.params.id);
    if (affectedRows > 0) {
        sendResponse(res, 204);
    } else {
        next();
    }
}
