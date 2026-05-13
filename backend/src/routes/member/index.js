"use strict";

const express = require("express");
const memberController = require("../../controllers/member.controller");
const { authorize } = require("../../middlewares/auth.middleware");

const router = express.Router();

router.get("/member/get-all", memberController.getAllMembers);
router.get("/member/get-list", memberController.getListMembers);
router.get("/member/get-select", memberController.getSelectMembers);
router.get("/member/search", memberController.searchMembers);
router.get("/member/statistics", memberController.getMemberStatistics);
router.get("/member/branch/:branchId", memberController.getMembersByBranch);
router.get("/member/:id/profile", memberController.getProfile);
router.get("/member/:id/activities", memberController.getMemberActivities);
router.get("/member/:id", memberController.getMemberById);

router.post("/member", authorize("admin"), memberController.createMember);

router.put("/member/:id", authorize("admin"), memberController.updateMember);
router.put("/member/:id/status", authorize("admin"), memberController.updateStatus);

router.delete("/member/:id", authorize("admin"), memberController.deleteMember);
router.delete("/member", authorize("admin"), memberController.deleteManyMembers);

module.exports = router;
