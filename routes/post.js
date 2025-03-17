import { Router } from "express";
import multer from "multer";
import path from "path";
import api from "../config/api.js";
import dirsConfig from "../config/dirs.js";
import uploadsConfig from "../config/uploads.js";
import connect from "../src/connect.js";
import { sendResponse, updateSessionLocals } from "../src/utils.js";
import { validateId, validateFields } from "../src/validate.js";
import { HttpError } from "../src/error.js";

const router = Router();

const allowedMimeTypes = new RegExp(uploadsConfig.allowedMimeTypes.join("|"));

const upload = multer({
    dest: path.join(
        import.meta.dirname,
        "../",
        dirsConfig.public,
        dirsConfig.uploads,
    ),
    limits: { fileSize: uploadsConfig.fileSizeLimit },
    fileFilter: (_req, file, callback) => {
        if (!allowedMimeTypes.test(file.mimetype)) {
            callback(new HttpError(400, "File type not supported."));
        } else {
            callback(null, true);
        }
    },
}).fields([
    { name: "icon", maxCount: 1 },
    { name: "images", maxCount: uploadsConfig.postImageLimit },
]);

function updateSessionPostListPath(req) {
    updateSessionLocals(req, { postListPath: req.originalUrl });
}

function throwPostNotFoundError(next, id) {
    next(new HttpError(404, `Post with ID: ${id} not found.`, true));
}

function createPublicImagePath(image) {
    return path.join("/", dirsConfig.uploads, image.filename);
}

function getUserId(req) {
    return req.session.passport?.user;
}

router.get(api.get.yourPosts, (req, res) => {
    updateSessionPostListPath(req);
    res.render("post/list", {
        renderAddForm: true,
        title: "Your posts",
        posts: connect
            .select("id", "title", "iconPath", "username")
            .from("posts")
            .leftJoin("users", "authorId")
            .where((r) => r.authorId === getUserId(req))
            .fetch_all(),
    });
});

router.get(api.get.explorePosts, (req, res) => {
    updateSessionPostListPath(req);
    res.render("post/list", {
        title: "Explore code editors",
        posts: connect
            .select("id", "title", "iconPath", "username")
            .from("posts")
            .leftJoin("users", "authorId")
            .fetch_all(),
    });
});

router.get(api.get.createPost, (_req, res) => {
    res.render("post/create");
});

router.get(`${api.get.viewPost}:id`, (req, res, next) => {
    const id = parseInt(req.params.id, 10);
    if (!handleValidationErrorJson(validateId(id), next)) {
        return;
    }
    const post = connect
        .select("id", "title", "iconPath", "content", "username")
        .from("posts")
        .where((r) => r.id === id)
        .fetch_one();
    if (post) {
        res.render("post/view", post);
    } else {
        throwPostNotFoundError(next, id);
    }
});

router.get(`${api.get.editPost}:id`, (req, res, next) => {
    const id = parseInt(req.params.id, 10);
    if (!handleValidationErrorJson(validateId(id), next)) {
        return;
    }
    const post = connect
        .select("id", "title", "iconPath", "content", "username")
        .from("posts")
        .where((r) => r.id === id)
        .fetch_one();
    if (post) {
        res.render("post/edit", post);
    } else {
        throwPostNotFoundError(next, id);
    }
});

function getFields(req) {
    const { title, content } = req.body;
    const icon = req.files.icon?.[0];
    return { title, icon, content };
}

function handleValidationErrorJson(validationResult, next) {
    const { isValid, err } = validationResult;
    if (!isValid) {
        next(err);
    }
    return isValid;
}

function handleUpload(req, res, next, callback) {
    upload(req, res, (err) => {
        if (err) {
            next(err);
        } else {
            callback(req, res, next);
        }
    });
}

function createPostHandler(req, res, next) {
    const fields = getFields(req);
    if (!handleValidationErrorJson(validateFields(fields), next)) {
        return;
    }
    const { insertId } = connect.insertInto("posts").values({
        title: fields.title,
        iconPath: createPublicImagePath(fields.icon),
        content: fields.content,
        authorId: getUserId(req),
    });
    sendResponse(res, 201, { id: insertId });
}

router.post(api.post.createPost, (req, res, next) => {
    upload(req, res, (err) => {
        if (err) {
            next(err);
        } else {
            const fields = getFields(req);
            if (!handleValidationErrorJson(validateFields(fields), next)) {
                return;
            }
            const { insertId } = connect.insertInto("posts").values({
                title: fields.title,
                iconPath: createPublicImagePath(fields.icon),
                content: fields.content,
                authorId: getUserId(req),
            });
            sendResponse(res, 201, { id: insertId });
        }
    });
});

function editPostHandler(req, res, next) {
    const id = parseInt(req.params.id, 10);
    if (!handleValidationErrorJson(validateId(id), res)) {
        return;
    }
    const fields = getFields(req);
    if (!handleValidationErrorJson(validateFields(fields), res)) {
        return;
    }
    const { affectedRows } = connect
        .update("posts")
        .set({
            title: fields.title,
            iconPath: createPublicImagePath(fields.icon),
            content: fields.content,
        })
        .where((r) => r.id === id);
    if (affectedRows > 0) {
        sendResponse(res, 204);
    } else {
        throwPostNotFoundError(next, id);
    }
}

router.post(api.post.createPost, (req, res, next) => {
    handleUpload(req, res, next, createPostHandler);
});

router.put(`${api.put.editPost}:id`, (req, res, next) => {
    handleUpload(req, res, next, editPostHandler);
});

router.delete(`${api.delete.deletePost}:id`, (req, res, next) => {
    const id = parseInt(req.params.id, 10);
    if (!handleValidationErrorJson(validateId(id), res)) {
        return;
    }
    const { affectedRows } = connect
        .deleteFrom("posts")
        .where((r) => r.id === id);
    if (affectedRows > 0) {
        sendResponse(res, 204);
    } else {
        throwPostNotFoundError(next, id);
    }
});

export default router;
