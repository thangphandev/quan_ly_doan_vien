"use strict";

const BranchService = require("../services/branch.service");

class BranchController {
  getAllBranches = async (req, res) => {
    const result = await BranchService.getAllBranches();
    return res.status(result.code).json(result);
  };

  getListBranches = async (req, res) => {
    const result = await BranchService.getListBranches(req.query);
    return res.status(result.code).json(result);
  };

  getSelectBranches = async (req, res) => {
    const result = await BranchService.getSelectBranches();
    return res.status(result.code).json(result);
  };

  getBranchById = async (req, res) => {
    const result = await BranchService.getBranchById(req.params.id);
    return res.status(result.code).json(result);
  };

  createBranch = async (req, res) => {
    const result = await BranchService.createBranch(req.body);
    return res.status(result.code).json(result);
  };

  updateBranch = async (req, res) => {
    const result = await BranchService.updateBranch(req.params.id, req.body);
    return res.status(result.code).json(result);
  };

  deleteBranch = async (req, res) => {
    const result = await BranchService.deleteBranch(req.params.id);
    return res.status(result.code).json(result);
  };

  deleteManyBranches = async (req, res) => {
    const result = await BranchService.deleteManyBranches(req.body.ids);
    return res.status(result.code).json(result);
  };

  getBranchStatistics = async (req, res) => {
    const result = await BranchService.getBranchStatistics();
    return res.status(result.code).json(result);
  };

  getMembersByBranch = async (req, res) => {
    const result = await BranchService.getMembersByBranch(req.params.branchId, req.query);
    return res.status(result.code).json(result);
  };

  addMemberToBranch = async (req, res) => {
    const { branchId } = req.params;
    const { memberId, position, startDate } = req.body;
    if (!memberId) {
      return res.status(400).json({ code: 400, success: false, message: "Thiếu memberId", data: null });
    }
    const result = await BranchService.addMemberToBranch(branchId, memberId, { position, startDate });
    return res.status(result.code).json(result);
  };

  removeMemberFromBranch = async (req, res) => {
    const { branchId, memberId } = req.params;
    const result = await BranchService.removeMemberFromBranch(branchId, memberId);
    return res.status(result.code).json(result);
  };

  assignBranchRole = async (req, res) => {
    const { branchId } = req.params;
    const { memberId, role } = req.body;
    if (!memberId || !role) {
      return res.status(400).json({ code: 400, success: false, message: "Thiếu memberId hoặc role", data: null });
    }
    const result = await BranchService.assignBranchRole(branchId, memberId, role);
    return res.status(result.code).json(result);
  };
}

module.exports = new BranchController();
