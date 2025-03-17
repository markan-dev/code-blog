import { Router } from "express";
import { apiConfig as api } from "../config/api.js";

const router = Router();

router.get(api.get.home, (_req, res) => {
    res.render("home", {
        disableDefaultTitle: true,
        centerContent: true,
    });
});

export default router;
