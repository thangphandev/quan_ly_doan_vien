"use strict";

const BaseService = require("./base.service");
const db = require("../models");
const News = db.News;

class NewsService extends BaseService {
  constructor() {
    super(News, {
      entityName: "tin t?c",
      searchFields: ["title"],
      requiredFields: ["title", "article_url"],
      selectFields: ["id", "title", "article_url", "image_url"],
    });
  }

  static getAllNews = async () => {
    const instance = new NewsService();
    return await instance.getAll();
  };

  static getListNews = async (params) => {
    const instance = new NewsService();
    return await instance.getList(params);
  };

  static getNewsById = async (id) => {
    const instance = new NewsService();
    return await instance.getById(id);
  };

  static createOrUpdateNews = async (data, id = null) => {
    const instance = new NewsService();
    return await instance.createOrUpdate(data, id);
  };

  static deleteNews = async (id) => {
    const instance = new NewsService();
    return await instance.delete(id);
  };

  static deleteManyNews = async (ids) => {
    const instance = new NewsService();
    return await instance.deleteMany(ids);
  };
}

module.exports = NewsService;
