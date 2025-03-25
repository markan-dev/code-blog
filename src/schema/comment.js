export const addCommentSchema = {
    postId: {
        isInt: { errorMessage: "Invalid post ID" },
        toInt: true,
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

export const commentIdSchema = {
    id: {
        in: ["params"],
        isInt: { errorMessage: "Invalid comment ID" },
        toInt: true,
    },
};
