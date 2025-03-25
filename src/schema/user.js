export const loginUserSchema = {
    username: {
        in: ["body"],
        trim: true,
        escape: true,
        notEmpty: { errorMessage: "Username is required" },
    },
    password: {
        in: ["body"],
        notEmpty: { errorMessage: "Password is required" },
    },
};

export const registerUserSchema = {
    username: {
        in: ["body"],
        trim: true,
        escape: true,
        notEmpty: { errorMessage: "Username is required" },
        isLength: {
            errorMessage: "Username must be between 3 and 20 characters long",
            options: {
                min: 3,
                max: 20,
            },
        },
        matches: {
            errorMessage:
                "Username can only contain letters, numbers, and underscores",
            options: /^\w+$/,
        },
    },
    password: {
        in: ["body"],
        notEmpty: { errorMessage: "Password is required" },
        custom: {
            options: (value, { req }) => {
                if (value !== req.body.repeatPassword) {
                    throw new Error("Passwords do not match");
                }
                return true;
            },
        },
        isLength: {
            errorMessage: "Password must be between 8 and 64 characters long",
            options: {
                min: 8,
                max: 64,
            },
        },
        matches: {
            errorMessage:
                "Password must contain at least one uppercase letter, one lowercase letter, one number, and one special character",
            options:
                /^(?=.*?[a-z])(?=.*?[A-Z])(?=.*?\d)(?=.*?[\\!"#$%&'()*+,\-.\/:;=<>?@[\]^_`{|}~]).+$/,
        },
    },
    repeatPassword: {
        in: ["body"],
        notEmpty: { errorMessage: "Repeated password is required" },
    },
};
