import { Router } from "express";
import api from "../config/api.js";
import { useSchema } from "../schema/index.js";
import { createPostSchema, postIdSchema } from "../schema/post.js";
import asyncHanlder from "express-async-handler";
import * as controller from "../controllers/post.js";
import {
    handleUpload,
    updatePostListPath,
    throwPostNotFoundError,
} from "../middleware/post.js";

const router = Router();

router.get(api.get.postList, updatePostListPath, controller.postListGet);

router.get(api.get.explore, updatePostListPath, controller.postExploreGet);

router.get(api.get.createPost, controller.postCreateGet);

router.get(
    `${api.get.postDetails}:id`,
    useSchema(postIdSchema),
    controller.postDetailsGet,
    throwPostNotFoundError,
);

router.get(
    `${api.get.editPost}:id`,
    useSchema(postIdSchema),
    controller.postEditGet,
    throwPostNotFoundError,
);

router.post(
    api.post.createPost,
    handleUpload,
    useSchema(createPostSchema),
    asyncHanlder(controller.postCreatePost),
);

router.put(
    `${api.put.editPost}:id`,
    handleUpload,
    useSchema({ ...postIdSchema, ...createPostSchema }),
    asyncHanlder(controller.postEditPut),
    throwPostNotFoundError,
);

router.delete(
    `${api.delete.deletePost}:id`,
    useSchema(postIdSchema),
    asyncHanlder(controller.postDeleteDelete),
    throwPostNotFoundError,
);

export default router;
