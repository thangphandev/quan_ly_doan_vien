"use strict";

const express = require("express");
const newsController = require("../../controllers/news.controller");
const {
  authenticate,
  authorize,
} = require("../../middlewares/auth.middleware");

const router = express.Router();

router.get("/news/get-all", newsController.getAllNews);
router.get("/news/get-list", newsController.getListNews);
router.get("/news/:id", newsController.getNewsById);

router.post(
  "/news",
  authenticate,
  authorize("admin"),
  newsController.createNews
);
router.put(
  "/news/:id",
  authenticate,
  authorize("admin"),
  newsController.updateNews
);
router.delete(
  "/news/:id",
  authenticate,
  authorize("admin"),
  newsController.deleteNews
);
router.delete(
  "/news",
  authenticate,
  authorize("admin"),
  newsController.deleteManyNews
);

module.exports = router;
