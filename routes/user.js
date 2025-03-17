import { Router } from "express";
import { HttpError } from "../src/error.js";
import api from "../config/api.js";
import passport from "passport";
import connect from "../src/connect.js";
import { updateSessionLocals } from "../src/session.js";
import { sendResponse } from "../src/utils.js";
import { handleValidation, validateFields } from "../src/validate.js";
import { Strategy as LocalStrategy } from "passport-local";
import multer from "multer";

const upload = multer();

passport.use(
    new LocalStrategy((username, password, done) => {
        const fields = { username, password };
        if (!handleValidation(validateFields(fields), next)) {
            return;
        }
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

const router = Router();

router.get(api.get.account, (_req, res) => {
    res.render("user/account");
});

router.get(api.get.logIn, (_req, res) => {
    res.render("user/log-in", {
        disableNavbar: true,
        disableDefaultTitle: true,
    });
});

router.get(api.get.register, (_req, res) => {
    res.render("user/register", {
        disableNavbar: true,
        disableDefaultTitle: true,
    });
});

router.post(api.post.logOut, (req, res, next) => {
    req.session.destroy((err) => {
        if (err) {
            next(err);
        } else {
            sendResponse(res, 200);
        }
    });
});

function login(req, res, user) {
    req.logIn(user, (err) => {
        if (err) {
            next(err);
        } else {
            updateSessionLocals(req, { isAuthenticated: true });
            sendResponse(res, 200);
        }
    });
}

router.post(api.post.logIn, upload.none(), (req, res, next) =>
    passport.authenticate("local", (err, user, errInfo, statusCode) => {
        if (err) {
            next(err);
        } else if (!user) {
            next(new HttpError(statusCode, errInfo.message));
        } else {
            login(req, res, user);
        }
    })(req, res, next),
);

router.post(api.post.register, upload.none(), (req, res, next) => {
    sendResponse(res, 200);
});

export default router;
