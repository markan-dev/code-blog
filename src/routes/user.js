import { Router } from "express";
import api from "../config/api.js";
import { useSchema } from "../schema/index.js";
import { upload } from "../../app.js";
import { loginUserSchema, registerUserSchema } from "../schema/user.js";
import asyncHanlder from "express-async-handler";
import * as controller from "../controllers/user.js";

const router = Router();

router.get(api.get.userDetails, controller.userDetailsGet);

router.get(api.get.logIn, controller.userLogInGet);

router.get(api.get.register, controller.userRegisterGet);

router.post(
    api.post.logIn,
    upload.none(),
    useSchema(loginUserSchema),
    controller.userLoginPost,
);

router.post(
    api.post.register,
    upload.none(),
    useSchema(registerUserSchema),
    asyncHanlder(controller.userRegisterPost),
);

router.post(api.post.logOut, controller.userLogOutPost);

export default router;
