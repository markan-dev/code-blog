import { Router } from "express";
import api from "../config/api.js";
import { useSchema } from "../schema/index.js";
import { upload } from "../../app.js";
import { loginUserSchema, registerUserSchema } from "../schema/user.js";
import asyncHanlder from "express-async-handler";
import * as controller from "../controllers/user.js";
import passport from "passport";
import { requireNoAuth, authenticate } from "../middleware/auth.js";

const router = Router();

router.get(api.get.userDetails, authenticate, controller.userDetailsGet);

router.get(api.get.logIn, requireNoAuth, controller.userLogInGet);

router.get(api.get.register, requireNoAuth, controller.userRegisterGet);

router.post(
    api.post.logIn,
    upload.none(),
    useSchema(loginUserSchema),
    requireNoAuth,
    passport.authenticate("local"),
    controller.userLoginPost,
);

router.post(
    api.post.register,
    upload.none(),
    useSchema(registerUserSchema),
    requireNoAuth,
    asyncHanlder(controller.userRegisterPost),
);

router.post(api.post.logOut, controller.userLogOutPost);

export default router;
