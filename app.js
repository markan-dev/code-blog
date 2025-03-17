import JsonSessionStore from "./src/json/session-store.js";
import config from "./config/index.js";
import express from "express";
import expressLayouts from "express-ejs-layouts";
import { readdirSync, readFileSync } from "fs";
import https from "https";
import favicon from "serve-favicon";
import method_override from "method-override";
import passport from "passport";
import path from "path";
import session from "express-session";
import { addPathInfo } from "./src/utils.js";
import { attachSessionLocals } from "./src/session.js";
import { HttpError, handleError } from "./src/error.js";

const app = express();

app.locals.api = config.api;
app.locals.public = config.publicFiles;
app.set("view engine", "ejs");
app.set("views", path.join(import.meta.dirname, config.dirs.views));

app.use(express.urlencoded({ extended: true }));
app.use(method_override("_method"));
app.use(express.static(path.join(import.meta.dirname, config.dirs.public)));
app.use(express.static(path.join(import.meta.dirname, config.dirs.bootstrap)));
app.use(expressLayouts);
app.use(
    favicon(
        path.join(
            import.meta.dirname,
            config.dirs.public,
            config.publicFiles.images.icon,
        ),
    ),
);

app.use(
    session({
        secret: config.session.secret,
        resave: false,
        saveUninitialized: true,
        store: new JsonSessionStore(
            path.join(import.meta.dirname, config.session.storePath),
        ),
        cookie: { secure: true },
    }),
);

app.use(passport.initialize());
app.use(passport.session());
app.use(addPathInfo);
app.use(attachSessionLocals);

const routesDir = path.join(import.meta.dirname, config.dirs.routes);
const sslOptions = {
    key: readFileSync(path.join(import.meta.dirname, config.ssl.keyPath)),
    cert: readFileSync(path.join(import.meta.dirname, config.ssl.certPath)),
};
const jsFileRegExp = /\.c|m?js$/;

const routes = readdirSync(routesDir)
    .filter((f) => jsFileRegExp.test(f))
    .map(async (file) => import(path.join(routesDir, file)));

Promise.all(routes).then((routes) => {
    routes.forEach((r) => app.use(r.default));
    app.all("*", (_req, _res, next) => {
        next(new HttpError(404, "Page not found."));
    });
    app.use("*", (err, req, res, _next) => {
        handleError(err, res, req.method === "GET");
    });
    https
        .createServer(sslOptions, app)
        .listen(config.server.port, config.server.host, () => {
            console.log(`https://${config.server.host}:${config.server.port}`);
        });
});

export default app;
