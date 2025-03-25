import path from "path";
import dirsConfig from "../config/dirs.js";

function createPublicFilePath(file) {
    return path.join("/", dirsConfig.uploads, file.filename);
}

export const postSchema = {
    title: {
        in: ["body"],
        trim: true,
        escape: true,
        notEmpty: { errorMessage: "Title is required" },
        isLength: {
            options: { max: 20 },
            errorMessage: "Title can be at most 20 characters long",
        },
    },
    content: {
        in: ["body"],
        notEmpty: { errorMessage: "Content is required" },
        isLength: {
            options: { max: 1024 },
            errorMessage: "Content can be at most 1024 characters long",
        },
    },
};

export const requiredIconSchema = {
    icon: {
        custom: {
            options: (_, { req }) => {
                const icon = req.files.icon?.[0];
                if (!icon) {
                    throw new Error("Icon is required");
                }
                req.body.iconPath = createPublicFilePath(icon);
                return true;
            },
        },
    },
};

export const optionalIconSchema = {
    icon: {
        custom: {
            options: (_, { req }) => {
                const icon = req.files.icon?.[0];
                if (icon) {
                    req.body.iconPath = createPublicFilePath(icon);
                }
                return true;
            },
        },
    },
};

export const postIdSchema = {
    id: {
        in: ["params"],
        isInt: { errorMessage: "Invalid post ID" },
        toInt: true,
    },
};
