"use strict";

const express = require("express");
const router = express.Router();
const { authenticate } = require("../middlewares/auth.middleware");
const sliderBannerController = require("../controllers/slider_banner.controller");
const activityController = require("../controllers/activity.controller");
const memberController = require("../controllers/member.controller");
const memberRoleController = require("../controllers/member_role.controller");

router.use("/v1/api", require("./access"));
router.use("/v1/api", require("./news"));
router.get(
  "/v1/api/slider-banner/home",
  sliderBannerController.getActiveSlidersForHome
);
router.get("/v1/api/activity/public/:id", activityController.getPublicActivityById);
router.post(
  "/v1/api/activity/:activityId/register-form",
  activityController.registerFromPublicForm
);
router.get(
  "/v1/api/member-role/executive-board",
  memberRoleController.getExecutiveBoard
);

// ============================================================
// PUBLIC routes - Tra cứu hoạt động sinh viên (không cần đăng nhập)
// ============================================================
router.get("/v1/api/member/get-list", memberController.getListMembers);
router.get("/v1/api/member/search", memberController.searchMembers);
router.get("/v1/api/member/:id/activities", memberController.getMemberActivities);
router.get("/v1/api/activity/member-activities", activityController.getActivitiesByStudentId);
router.get("/v1/api/activity/member/:memberId/activities", activityController.getMemberActivities);

router.use("/v1/api", authenticate);

router.use("/v1/api", require("./cohort"));
router.use("/v1/api", require("./member"));
router.use("/v1/api", require("./branch"));

router.use("/v1/api", require("./youth_union_branch"));

router.use("/v1/api", require("./activity"));

router.use("/v1/api", require("./youth_union_member"));

router.use("/v1/api", require("./member_transfer"));

router.use("/v1/api", require("./member_role"));

router.use("/v1/api", require("./account"));

router.use("/v1/api", require("./slider_banner"));

router.use("/v1/api", require("./content_introduct"));

router.use("/v1/api", require("./file_upload"));

router.use("/v1/api", require("./member_review"));

router.use("/v1/api", require("./upload"));
router.use("/v1/api", require("./dashboard"));

module.exports = router;
