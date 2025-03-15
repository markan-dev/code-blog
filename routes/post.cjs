const express = require("express");
const multer = require("multer");
const path = require("path");
const config = require("../config.cjs");
const { connect } = require("../src/connect.cjs");
const { sendResponse, updateSessionLocals } = require("../src/utils.cjs");
const { validateId, validateFields } = require("../src/validate.cjs");
const { HttpError, errorResponder } = require("../src/error.cjs");

const router = express.Router();

const allowedMimeTypes = new RegExp(config.uploads.allowedMimeTypes.join("|"));

const updateSessionPostListPath = (req) => {
    updateSessionLocals(req, { postListPath: req.originalUrl });
};
const throwPostNotFoundError = (next, id) => {
    next(new HttpError(404, `Post with ID: ${id} not found.`, true));
};
const createPublicImagePath = (image) => {
    return path.join("/", config.dirs.uploads, image.filename);
};
const getUserId = (req) => req.session?.passport?.user;
const upload = multer({
    dest: path.join(__dirname, "../", config.dirs.public, config.dirs.uploads),
    limits: { fileSize: config.uploads.fileSizeLimit },
    fileFilter: (_req, file, callback) => {
        if (!allowedMimeTypes.test(file.mimetype)) {
            callback(new HttpError(400, "File type not supported."));
        } else {
            callback(null, true);
        }
    },
}).fields([
    { name: "icon", maxCount: 1 },
    { name: "images", maxCount: config.uploads.postImageLimit },
]);

router.get("/", (req, res) => {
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

router.get("/explore", (req, res) => {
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

router.get("/create", (_req, res) => {
    res.render("post/create");
});

router.get("/:id", (req, res, next) => {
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
        res.render("post", post);
    } else {
        throwPostNotFoundError(next, id);
    }
});

router.get("/edit/:id", (req, res, next) => {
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

router.post(
    "/create",
    upload,
    errorResponder(),
    (req, res, next) => {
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
    },
    errorResponder(),
);

router.put(
    "/:id",
    upload,
    errorResponder(),
    (req, res, next) => {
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
    },
    errorResponder(),
);

router.delete(
    "/:id",
    (req, res, next) => {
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
    },
    errorResponder(),
);

module.exports = router;
