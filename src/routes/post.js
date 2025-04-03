import { Router } from "express";
import api from "../config/api.js";
import { useSchema } from "../schema/index.js";
import {
    postSchema,
    postIdSchema,
    requiredIconSchema,
    optionalIconSchema,
} from "../schema/post.js";
import asyncHanlder from "express-async-handler";
import * as controller from "../controllers/post.js";
import {
    handleUpload,
    updatePostListPath,
    throwPostNotFoundError,
    authPostOwnerAndAdmin,
} from "../middleware/post.js";
import { authenticate } from "../middleware/auth.js";

const router = Router();

router.get(
    api.get.postList,
    authenticate,
    updatePostListPath,
    controller.postListGet,
);

router.get(api.get.explore, updatePostListPath, controller.postExploreGet);

router.get(api.get.createPost, authenticate, controller.postCreateGet);

router.get(
    `${api.get.postDetails}:id`,
    useSchema(postIdSchema),
    controller.postDetailsGet,
    throwPostNotFoundError,
);

router.get(
    `${api.get.editPost}:id`,
    useSchema(postIdSchema),
    authPostOwnerAndAdmin,
    controller.postEditGet,
    throwPostNotFoundError,
);

router.post(
    api.post.createPost,
    handleUpload,
    useSchema({ ...postSchema, ...requiredIconSchema }),
    authenticate,
    asyncHanlder(controller.postCreatePost),
);

router.put(
    `${api.put.editPost}:id`,
    handleUpload,
    useSchema({ ...postIdSchema, ...postSchema, ...optionalIconSchema }),
    authPostOwnerAndAdmin,
    asyncHanlder(controller.postEditPut),
    throwPostNotFoundError,
);

router.delete(
    `${api.delete.deletePost}:id`,
    useSchema(postIdSchema),
    authPostOwnerAndAdmin,
    asyncHanlder(controller.postDeleteDelete),
    throwPostNotFoundError,
);

export default router;
