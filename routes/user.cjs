const express = require("express");
const { HttpError, errorResponder } = require("../src/error.cjs");
const passport = require("passport");
const { connect } = require("../src/connect.cjs");
const { sendResponse, updateSessionLocals } = require("../src/utils.cjs");
const LocalStrategy = require("passport-local").Strategy;
const multer = require("multer");
const upload = multer();

passport.use(
    new LocalStrategy((username, password, done) => {
        const user = connect
            .select("*")
            .from("users")
            .where((r) => r.username === username)
            .fetch_one();
        if (!user || password !== user.password) {
            done(new HttpError(401, "Incorrect username and/or password."));
        } else {
            done(null, user);
        }
    }),
);
passport.serializeUser((user, done) => done(null, user.id));
passport.deserializeUser((id, done) => {
    const user = connect
        .select("*")
        .from("users")
        .where((r) => r.id === id)
        .fetch_one();
    if (!user) {
        done(new HttpError(500, "User not found."));
    } else {
        done(null, user);
    }
});

const router = express.Router();

router.get("/", (_req, res) => {
    res.render("user");
});

router.get("/sign_in", (_req, res) => {
    res.render("user/sign_in", {
        disableNavbar: true,
        disableDefaultTitle: true,
    });
});

const login = (req, res, user) => {
    req.logIn(user, (err) => {
        if (err) {
            next(err);
        } else {
            updateSessionLocals(req, { isAuthenticated: true });
            sendResponse(res, 200);
        }
    });
};

router.post(
    "/sign_in",
    upload.none(),
    (req, res, next) =>
        passport.authenticate("local", (err, user, errInfo, statusCode) => {
            if (err) {
                next(err);
            } else if (!user) {
                next(new HttpError(statusCode, errInfo.message));
            } else {
                login(req, res, user);
            }
        })(req, res, next),
    errorResponder(),
);

router.get("/register", (_req, res) => {
    res.render("user/register");
});

router.get(
    "/log_out",
    (req, res, next) => {
        req.session.destroy((err) => {
            if (err) {
                next(err);
            } else {
                sendResponse(res, 200);
            }
        });
    },
    errorResponder(),
);

module.exports = router;
