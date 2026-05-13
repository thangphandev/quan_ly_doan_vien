"use strict";

const express = require("express");
const router = express.Router();
const dashboardController = require("../../controllers/dashboard.controller");
const { authorize } = require("../../middlewares/auth.middleware");

console.log("dashboardController keys:", Object.keys(dashboardController));
console.log("getReport type:", typeof dashboardController.getReport);
console.log("exportReport type:", typeof dashboardController.exportReport);

router.get("/dashboard/overview", authorize("admin"), dashboardController.getOverview);
router.get(
  "/dashboard/statistics/branch",
  authorize("admin"),
  dashboardController.getBranchStats
);
router.get(
  "/dashboard/statistics/top-members",
  authorize("admin"),
  dashboardController.getTopMembers
);
router.get("/dashboard/report", authorize("admin"), dashboardController.getReport);
router.get(
  "/dashboard/report/export",
  authorize("admin"),
  dashboardController.exportReport
);

module.exports = router;
