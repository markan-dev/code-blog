const config = require("./config.json");
const jsonDB = require("./src/json_db.cjs");

const express = require("express");
const path = require("path");
const expressLayouts = require("express-ejs-layouts");
const method_override = require("method-override");

const app = express();

app.locals.config = config.appLocals;
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, config.dirs.views));
app.use(express.urlencoded({ extended: true }));
app.use(method_override("_method"));
app.use(expressLayouts);
app.use(express.static(path.join(__dirname, config.dirs.public)));
app.use(express.static(path.join(__dirname, config.dirs.bootstrap)));
app.use(addPath);

function addPath(req, res, next) {
    res.locals.path = req.path;
    next();
}

Object.entries(config.routes).forEach(([route, routerPath]) => {
    app.use(route, require(routerPath));
});

app.listen(config.server.port, config.server.host, () => {
    console.log(`http://${config.server.host}:${config.server.port}`);
});

app.all("*", (_req, res) => {
    res.status(404).render("not_found");
});
