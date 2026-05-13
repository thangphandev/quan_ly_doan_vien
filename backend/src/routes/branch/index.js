"use strict";

const express = require("express");
const branchController = require("../../controllers/branch.controller");
const { authorize } = require("../../middlewares/auth.middleware");

const router = express.Router();

router.get("/youth-union-branch/get-all", branchController.getAllBranches);
router.get("/youth-union-branch/get-list", branchController.getListBranches);
router.get("/youth-union-branch/get-select", branchController.getSelectBranches);
router.get("/youth-union-branch/statistics", branchController.getBranchStatistics);
router.get("/youth-union-branch/:branchId/members", branchController.getMembersByBranch);
router.post("/youth-union-branch/:branchId/members", authorize("admin"), branchController.addMemberToBranch);
router.put("/youth-union-branch/:branchId/assign-role", authorize("admin"), branchController.assignBranchRole);
router.delete("/youth-union-branch/:branchId/members/:memberId", authorize("admin"), branchController.removeMemberFromBranch);
router.get("/youth-union-branch/:id", branchController.getBranchById);

router.post("/youth-union-branch", authorize("admin"), branchController.createBranch);

router.put("/youth-union-branch/:id", authorize("admin"), branchController.updateBranch);

router.delete("/youth-union-branch/:id", authorize("admin"), branchController.deleteBranch);
router.delete("/youth-union-branch", authorize("admin"), branchController.deleteManyBranches);

module.exports = router;
