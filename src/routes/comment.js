import { Router } from "express";
import api from "../config/api.js";
import * as controller from "../controllers/comment.js";
import asyncHandler from "express-async-handler";
import { useSchema } from "../schema/index.js";
import { commentIdSchema, addCommentSchema } from "../schema/comment.js";
import { authAdmin, authenticate } from "../middleware/auth.js";
import { upload } from "../../app.js";

const router = Router();

router.post(
    api.post.addComment,
    authenticate,
    upload.none(),
    useSchema(addCommentSchema),
    asyncHandler(controller.commentAddPost),
);

router.delete(
    `${api.delete.deleteComment}:id`,
    authAdmin,
    useSchema(commentIdSchema),
    asyncHandler(controller.commentDeletePost),
);

export default router;
