import { HttpError } from "../error.js";
import { updateSessionLocals } from "../session.js";
import { sendResponse } from "../utils.js";
import { hash } from "bcrypt";
import passport from "passport";
import * as User from "../models/user.js";

function logIn(user, req, res, next) {
    req.logIn(user, (err) => {
        if (err) {
            next(err);
        } else {
            updateSessionLocals(req, { isAuthenticated: true });
            sendResponse(res, 200);
        }
    });
}

export function userDetailsGet(_req, res) {
    res.render("user/details");
}

export function userRegisterGet(_req, res) {
    res.render("user/register", {
        disableNavbar: true,
        disableDefaultTitle: true,
    });
}

export function userLogInGet(_req, res) {
    res.render("user/log-in", {
        disableNavbar: true,
        disableDefaultTitle: true,
    });
}

export function userLoginPost(req, res, next) {
    passport.authenticate("local", (err, user, errInfo, statusCode) => {
        if (err) {
            next(err);
        } else if (!user) {
            next(new HttpError(statusCode, errInfo.message));
        } else {
            logIn(user, req, res, next);
        }
    })(req, res, next);
}

export async function userRegisterPost(req, res, next) {
    const { username, password } = req.body;
    const userExists = User.findOne({ username });
    if (userExists) {
        next(new HttpError(409, "User already exists."));
    } else {
        await User.create({
            username,
            password: await hash(password, 10),
        });
        sendResponse(res, 200);
    }
}

export function userLogOutPost(req, res, next) {
    req.logOut((err) => {
        if (err) {
            next(err);
        } else {
            sendResponse(res, 200);
        }
    });
}
