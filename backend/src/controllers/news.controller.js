"use strict";

const NewsService = require("../services/news.service");

class NewsController {
  getAllNews = async (req, res) => {
    try {
      const result = await NewsService.getAllNews();
      return res.status(result.code).json(result);
    } catch (error) {
      return res.status(500).json({ code: 500, success: false, message: error.message });
    }
  };

  getListNews = async (req, res) => {
    try {
      const { page, limit, search } = req.query;
      const result = await NewsService.getListNews({ page, limit, search });
      return res.status(result.code).json(result);
    } catch (error) {
      return res.status(500).json({ code: 500, success: false, message: error.message });
    }
  };

  getNewsById = async (req, res) => {
    try {
      const result = await NewsService.getNewsById(req.params.id);
      return res.status(result.code).json(result);
    } catch (error) {
      return res.status(500).json({ code: 500, success: false, message: error.message });
    }
  };

  createNews = async (req, res) => {
    try {
      const result = await NewsService.createOrUpdateNews(req.body);
      return res.status(result.code).json(result);
    } catch (error) {
      return res.status(500).json({ code: 500, success: false, message: error.message });
    }
  };

  updateNews = async (req, res) => {
    try {
      const result = await NewsService.createOrUpdateNews(req.body, req.params.id);
      return res.status(result.code).json(result);
    } catch (error) {
      return res.status(500).json({ code: 500, success: false, message: error.message });
    }
  };

  deleteNews = async (req, res) => {
    try {
      const result = await NewsService.deleteNews(req.params.id);
      return res.status(result.code).json(result);
    } catch (error) {
      return res.status(500).json({ code: 500, success: false, message: error.message });
    }
  };

  deleteManyNews = async (req, res) => {
    try {
      const result = await NewsService.deleteManyNews(req.body.ids);
      return res.status(result.code).json(result);
    } catch (error) {
      return res.status(500).json({ code: 500, success: false, message: error.message });
    }
  };
}

module.exports = new NewsController();
