require("dotenv").config();

const config = {
    server: {
        port: process.env.SERVER_PORT,
        host: process.env.SERVER_HOST,
    },
    db: {
        path: process.env.DB_PATH,
    },
    session: {
        secret: process.env.SESSION_SECRET,
        storePath: process.env.SESSION_STORE_PATH,
    },
    dirs: {
        public: "public",
        uploads: "uploads",
        views: "views",
        routes: "routes",
        bootstrap: "node_modules/bootstrap/dist",
    },
    uploads: {
        fileSizeLimit: parseInt(process.env.FILE_SIZE_LIMIT, 10),
        postImageLimit: parseInt(process.env.POST_IMAGE_LIMIT, 10),
        allowedMimeTypes: process.env.ALLOWED_MIME_TYPES.split(","),
    },
    ssl: {
        keyPath: process.env.SSL_KEY_PATH,
        certPath: process.env.SSL_CERT_PATH,
    },
    routes: {
        "/": "index.cjs",
        "/user": "user.cjs",
        "/post": "post.cjs",
    },
    appLocals: {
        navLinks: {
            authenticated: {
                left: [{ text: "Explore", href: "/post/explore" }],
                right: [
                    { text: "Your Posts", href: "/post" },
                    { text: "Account", href: "/user" },
                    { text: "Log out", href: "/user/log_out" },
                ],
            },
            unauthenticated: {
                left: [{ text: "Explore", href: "/post/explore" }],
                right: [
                    { text: "Register", href: "/user/register" },
                    { text: "Sign in", href: "/user/sign_in" },
                ],
            },
        },
    },
};

const requiredConfigs = [
    "SERVER_PORT",
    "SERVER_HOST",
    "DB_PATH",
    "SESSION_STORE_PATH",
    "SESSION_SECRET",
    "FILE_SIZE_LIMIT",
    "POST_IMAGE_LIMIT",
    "ALLOWED_MIME_TYPES",
    "SSL_KEY_PATH",
    "SSL_CERT_PATH",
];

requiredConfigs.forEach((key) => {
    if (!process.env[key]) {
        throw new Error(`Missing required environment variable: ${key}`);
    }
});

module.exports = config;
