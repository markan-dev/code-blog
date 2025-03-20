import JsonSessionStore from "./src/json/session-store.js";
import config from "./src/config/index.js";
import express from "express";
import expressLayouts from "express-ejs-layouts";
import expressSession from "express-session";
import https from "https";
import jsonDB from "./src/json/db.js";
import method_override from "method-override";
import multer from "multer";
import passport from "passport";
import path from "path";
import serveFavicon from "serve-favicon";
import { HttpError } from "./src/error.js";
import { Strategy as LocalStrategy } from "passport-local";
import { addPathInfo, importDir } from "./src/utils.js";
import { attachSessionLocals } from "./src/session.js";
import { catchAll, notFound } from "./src/middleware/index.js";
import { compare } from "bcrypt";
import { readFileSync } from "fs";
import * as User from "./src/models/user.js";

const app = express();

export const connect = new jsonDB(
    path.join(import.meta.dirname, config.db.path),
);

export const upload = multer({
    dest: path.join(
        import.meta.dirname,
        config.dirs.public,
        config.dirs.uploads,
    ),
    limits: { fileSize: config.fileUpload.fileSizeLimit },
    fileFilter: (_req, file, callback) => {
        if (!config.fileUpload.mimeTypeRegex.test(file.mimetype)) {
            callback(new HttpError(400, "File type not supported."));
        } else {
            callback(null, true);
        }
    },
});

const favicon = serveFavicon(
    path.join(
        import.meta.dirname,
        config.dirs.public,
        config.publicFiles.images.icon,
    ),
);

const session = expressSession({
    secret: config.session.secret,
    resave: false,
    saveUninitialized: true,
    store: new JsonSessionStore(
        path.join(import.meta.dirname, config.session.storePath),
    ),
    cookie: { secure: true, expires: config.session.expirationTime },
});

const sslOptions = {
    key: readFileSync(path.join(import.meta.dirname, config.ssl.keyPath)),
    cert: readFileSync(path.join(import.meta.dirname, config.ssl.certPath)),
};

const routesDir = path.join(import.meta.dirname, config.dirs.routes);

passport.use(
    new LocalStrategy(async (username, password, done) => {
        const user = User.findOne({ username });
        if (!user || !(await compare(password, user.password))) {
            done(new HttpError(401, "Incorrect username or password."));
        } else {
            done(null, user);
        }
    }),
);
passport.serializeUser((user, done) => done(null, user.id));
passport.deserializeUser((id, done) => {
    const user = User.findOne({ id });
    if (!user) {
        done(new HttpError(500, "User not found."));
    } else {
        done(null, user);
    }
});

app.locals.api = config.api;
app.locals.public = config.publicFiles;

app.set("view engine", "ejs");
app.set("views", path.join(import.meta.dirname, config.dirs.views));
app.set("layout", "layout");

app.use(express.urlencoded({ extended: true }));
app.use(method_override("_method"));
app.use(express.static(path.join(import.meta.dirname, config.dirs.public)));
app.use(express.static(path.join(import.meta.dirname, config.dirs.bootstrap)));
app.use(expressLayouts);
app.use(favicon);
app.use(session);
app.use(passport.initialize());
app.use(passport.session());
app.use(addPathInfo);
app.use(attachSessionLocals);

importDir(routesDir).then((routes) => {
    routes.forEach((r) => app.use(r.default));
    app.use("*", catchAll);
    app.all("*", notFound);
    https
        .createServer(sslOptions, app)
        .listen(config.server.port, config.server.host, () => {
            console.log(`https://${config.server.host}:${config.server.port}`);
        });
});
