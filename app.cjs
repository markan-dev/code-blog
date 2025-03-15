const config = require("./config.cjs");
const { errorResponder, HttpError } = require("./src/error.cjs");
const { addPathInfo, attachSessionLocals } = require("./src/utils.cjs");
const express = require("express");
const https = require("https");
const fs = require("fs");
const session = require("express-session");
const JsonSessionStore = require("./src/json/session_store.cjs");
const path = require("path");
const expressLayouts = require("express-ejs-layouts");
const method_override = require("method-override");
const passport = require("passport");

const app = express();
const sslOptions = {
    key: fs.readFileSync(path.join(__dirname, config.ssl.keyPath)),
    cert: fs.readFileSync(path.join(__dirname, config.ssl.certPath)),
};
app.locals.config = config.appLocals;

app.set("view engine", "ejs");
app.set("views", path.join(__dirname, config.dirs.views));
app.use(express.urlencoded({ extended: true }));
app.use(method_override("_method"));
app.use(express.static(path.join(__dirname, config.dirs.public)));
app.use(express.static(path.join(__dirname, config.dirs.bootstrap)));
app.use(expressLayouts);
app.use(
    session({
        secret: config.session.secret,
        resave: false,
        saveUninitialized: true,
        store: new JsonSessionStore(
            path.join(__dirname, config.session.storePath),
        ),
        cookie: { secure: true },
    }),
);
app.use(passport.initialize());
app.use(passport.session());
app.use(addPathInfo);
app.use(attachSessionLocals);

Object.entries(config.routes).forEach(([route, routerPath]) => {
    app.use(
        route,
        require(path.join(__dirname, config.dirs.routes, routerPath)),
    );
});

app.all("*", (_req, _res, next) => {
    next(new HttpError(404, "Page not found."));
});

app.use(errorResponder(true));

https
    .createServer(sslOptions, app)
    .listen(config.server.port, config.server.host, () => {
        console.log(`https://${config.server.host}:${config.server.port}`);
    });
