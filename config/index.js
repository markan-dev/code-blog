import api from "./api.js";
import db from "./db.js";
import dirs from "./dirs.js";
import publicFiles from "./public-files.js";
import server from "./server.js";
import session from "./session.js";
import ssl from "./ssl.js";
import uploads from "./uploads.js";

const requiredEnvVariables = [
    "ALLOWED_MIME_TYPES",
    "DB_PATH",
    "FILE_SIZE_LIMIT",
    "POST_IMAGE_LIMIT",
    "SERVER_HOST",
    "SERVER_PORT",
    "SESSION_SECRET",
    "SESSION_STORE_PATH",
    "SSL_CERT_PATH",
    "SSL_KEY_PATH",
];

requiredEnvVariables.forEach((key) => {
    if (!process.env[key]) {
        throw new Error(`Missing required environment variable: ${key}`);
    }
});

const config = {
    api,
    db,
    dirs,
    publicFiles,
    server,
    session,
    ssl,
    uploads,
};

export default config;
