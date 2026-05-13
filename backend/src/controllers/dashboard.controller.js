"use strict";

const DashboardService = require("../services/dashboard.service");

const dashboardController = {
  async getOverview(req, res) {
    const result = await DashboardService.getOverview(req.query);
    // Tắt cache để tránh 304 Not Modified
    res.set('Cache-Control', 'no-store, no-cache, must-revalidate');
    res.set('Pragma', 'no-cache');
    return res.status(result.code || 200).json(result);
  },

  async getBranchStats(req, res) {
    const result = await DashboardService.getBranchStats(req.query);
    return res.status(result.code || 200).json(result);
  },

  async getTopMembers(req, res) {
    const result = await DashboardService.getTopMembers(req.query);
    return res.status(result.code || 200).json(result);
  },

  async getReport(req, res) {
    const result = await DashboardService.getReport(req.query);
    return res.status(result.code || 200).json(result);
  },

  async exportReport(req, res) {
    const result = await DashboardService.exportReport(req.query);
    return res.status(result.code || 200).json(result);
  },
};

module.exports = dashboardController;