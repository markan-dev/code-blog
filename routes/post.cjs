const express = require("express");
const multer = require("multer");
const path = require("path");
const config = require("../config.json");
const { connect } = require("../src/connect.cjs");

class UnsupportedFileTypeError extends Error {}

const router = express.Router();
const allowedMimeTypes = new RegExp(config.multer.allowedMimeTypes.join("|"));
const upload = multer({
    dest: path.join(__dirname, "../", config.dirs.public, config.dirs.uploads),
    limits: { fileSize: config.multer.fileSizeLimit },
    fileFilter: (_req, file, callback) => {
        if (allowedMimeTypes.test(file.mimetype)) return callback(null, true);
        else callback(new UnsupportedFileTypeError("File type not supported"));
    },
}).fields([
    { name: "icon", maxCount: 1 },
    { name: "images", maxCount: 8 },
]);
const internalErrors = [UnsupportedFileTypeError, multer.MulterError];

router.get("/", (_req, res) => {
    res.status(200).render("post/list", {
        navbarVariant: "search",
        renderAddForm: true,
        title: "Your posts",
        posts: connect
            .select("id", "title", "iconPath", "username")
            .from("posts")
            .leftJoin("users", "authorId")
            .where((r) => r.authorId === 0)
            .fetch_all(),
    });
});

router.get("/explore", (_req, res) => {
    res.status(200).render("post/list", {
        navbarVariant: "search",
        title: "Explore",
        posts: connect
            .select("id", "title", "iconPath", "username")
            .from("posts")
            .leftJoin("users", "authorId")
            .fetch_all(),
    });
});

router.get("/create", (_req, res) => {
    res.status(200).render("post/create");
});

router.get("/:id", (req, res) => {
    const id = parseInt(req.params.id);
    const post = connect
        .select("id", "title", "iconPath", "content", "username")
        .from("posts")
        .where((r) => r.id === id)
        .fetch_one();
    if (post) res.status(200).render("post", post);
    else res.status(404).render("post/not_found");
});

router.get("/edit/:id", (req, res) => {
    const id = parseInt(req.params.id);
    const post = connect
        .select("id", "title", "iconPath", "content", "username")
        .from("posts")
        .where((r) => r.id === id)
        .fetch_one();
    if (post) res.status(200).render("post/edit", post);
    else res.status(404).render("post/not_found");
});

function getCreatePostFormFields(req) {
    const fields = {
        title: req.body.title,
        icon: req.files.icon?.[0],
        content: req.body.content,
    };
    return {
        fields,
        emptyFieldNames: Object.entries(fields)
            .filter(([_, v]) => !v)
            .map(([n, _]) => n),
    };
}

function getErrStatusCode(err) {
    internalErrors.some((e) => err instanceof e) ? 400 : 500;
}

function getUploadedFilePath(image) {
    return path.join("/", config.dirs.uploads, image.filename);
}

router.post("/create", (req, res) => {
    upload(req, res, (err) => {
        if (err) {
            return res
                .status(getErrStatusCode(err))
                .json({ message: err.message });
        }
        const { fields, emptyFieldNames } = getCreatePostFormFields(req);
        if (emptyFieldNames.length)
            return res.status(400).json({
                message: `Fields missing: ${emptyFieldNames.join(", ")}`,
            });
        const { insertId } = connect.insertInto("posts").values({
            title: fields.title,
            iconPath: getUploadedFilePath(fields.icon),
            content: fields.content,
        });
        res.status(201).json({ id: insertId });
    });
});

router.put("/:id", (req, res) => {
    const id = parseInt(req.params.id);
    const { affectedRows } = connect
        .update("posts")
        .set({
            title: req.body.title,
            icon: req.body.image,
            text: req.body.text,
        })
        .where((r) => r.id === id);
    if (affectedRows) res.status(204).end();
    else res.sendStatus(404).end();
});

router.delete("/:id", (req, res) => {
    const id = parseInt(req.params.id);
    const { affectedRows } = connect
        .deleteFrom("posts")
        .where((r) => r.id === id);
    if (affectedRows) return res.status(204).end();
    else res.status(404).end();
});

module.exports = router;
