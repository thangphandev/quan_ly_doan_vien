"use strict";

const MemberService = require("../services/member.service");

class MemberController {
  getAllMembers = async (req, res) => {
    const result = await MemberService.getAllMembers();
    return res.status(result.code).json(result);
  };

  getListMembers = async (req, res) => {
    const result = await MemberService.getListMembers(req.query);
    return res.status(result.code).json(result);
  };

  getSelectMembers = async (req, res) => {
    const result = await MemberService.getSelectMembers();
    return res.status(result.code).json(result);
  };

  getMemberById = async (req, res) => {
    const result = await MemberService.getMemberById(req.params.id);
    return res.status(result.code).json(result);
  };

  createMember = async (req, res) => {
    try {
      const result = await MemberService.createMember(req.body);
      return res.status(result.code).json(result);
    } catch (error) {
      console.error('[Member] createMember error:', error.message);
      return res.status(500).json({ code: 500, success: false, message: error.message, data: null });
    }
  };

  updateMember = async (req, res) => {
    try {
      const result = await MemberService.updateMember(req.params.id, req.body);
      return res.status(result.code).json(result);
    } catch (error) {
      console.error('[Member] updateMember error:', error.message);
      return res.status(500).json({ code: 500, success: false, message: error.message, data: null });
    }
  };

  deleteMember = async (req, res) => {
    try {
      const result = await MemberService.deleteMember(req.params.id);
      return res.status(result.code).json(result);
    } catch (error) {
      console.error('[Member] deleteMember error:', error.message);
      return res.status(500).json({ code: 500, success: false, message: error.message, data: null });
    }
  };

  deleteManyMembers = async (req, res) => {
    const result = await MemberService.deleteManyMembers(req.body.ids);
    return res.status(result.code).json(result);
  };

  searchMembers = async (req, res) => {
    try {
      const result = await MemberService.searchMembers(req.query);
      return res.status(result.code).json(result);
    } catch (error) {
      console.error('[Member] searchMembers error:', error.message);
      return res.status(500).json({ code: 500, success: false, message: error.message, data: null });
    }
  };

  getMemberStatistics = async (req, res) => {
    const result = await MemberService.getMemberStatistics();
    return res.status(result.code).json(result);
  };

  getMembersByBranch = async (req, res) => {
    const result = await MemberService.getMembersByBranch(req.params.branchId, req.query);
    return res.status(result.code).json(result);
  };

  getProfile = async (req, res) => {
    const result = await MemberService.getProfile(req.params.id);
    return res.status(result.code).json(result);
  };

  getMemberActivities = async (req, res) => {
    const result = await MemberService.getMemberActivities(req.query);
    return res.status(result.code).json(result);
  };

  updateStatus = async (req, res) => {
    const result = await MemberService.updateMemberStatus(req.params.id, req.body.status);
    return res.status(result.code).json(result);
  };
}

module.exports = new MemberController();
