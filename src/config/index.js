import api from "./api.js";
import db from "./db.js";
import dirs from "./dirs.js";
import fileUpload from "./file-upload.js";
import publicFiles from "./public-files.js";
import server from "./server.js";
import session from "./session.js";
import ssl from "./ssl.js";

const requiredEnvVariables = [
    "DB_PATH",
    "FILE_SIZE_LIMIT",
    "MIME_TYPE_REGEX",
    "POST_IMAGE_LIMIT",
    "SERVER_HOST",
    "SERVER_PORT",
    "SESSION_EXPIRATION_TIME",
    "SESSION_SECRET",
    "SESSION_STORE_PATH",
    "SSL_CERT_PATH",
    "SSL_KEY_PATH",
];

requiredEnvVariables.forEach((key) => {
    if (process.env[key] == null) {
        throw new Error(`Missing required environment variable: ${key}`);
    }
});

const config = {
    api,
    db,
    dirs,
    fileUpload,
    publicFiles,
    server,
    session,
    ssl,
};

export default config;
