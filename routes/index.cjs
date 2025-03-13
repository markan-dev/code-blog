const express = require("express");

const router = express.Router();

router.get("/", (_req, res) => {
    res.status(200).render("index");
});

module.exports = router;
