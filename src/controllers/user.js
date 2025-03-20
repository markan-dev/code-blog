import HttpError from "../http-error.js";
import { updateSessionLocals } from "../session.js";
import { sendResponse } from "../utils.js";
import { hash } from "bcrypt";
import * as User from "../models/user.js";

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

export function userLoginPost(req, res) {
    updateSessionLocals(req, { isAuthenticated: true });
    sendResponse(res, 200);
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
            permissionLevel: 1,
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
