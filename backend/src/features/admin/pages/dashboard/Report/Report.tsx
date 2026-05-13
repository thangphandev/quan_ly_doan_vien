"use strict";

const express = require("express");
const router = express.Router();
const dashboardController = require("../../controllers/dashboard.controller");

router.get("/dashboard/report", dashboardController.getReport);
router.get("/dashboard/report/export", dashboardController.exportReport);

module.exports = router;