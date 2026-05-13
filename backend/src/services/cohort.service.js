"use strict";

const BaseService = require("./base.service");
const { Op } = require("sequelize");
const db = require("../models");
const Cohort = db.Cohort;
const YouthUnionBranch = db.YouthUnionBranch;

/**
 * CohortService - Service quản lý Cohort
 * Kế thừa từ BaseService và sử dụng các phương thức CRUD chuẩn
 */
class CohortService extends BaseService {
  constructor() {
    super(Cohort, {
      entityName: "cohort",
      searchFields: ["name", "code"], // Các trường để search
      requiredFields: ["code", "name", "start_year"], // Các trường bắt buộc
      uniqueFields: ["code"], // Các trường unique cần check
      selectFields: ["id", "code", "name"], // Các trường cho dropdown/select
    });
  }

  // Wrapper methods để giữ API tương thích với code cũ
  static getAllCohorts = async () => {
    const instance = new CohortService();
    return await instance.getAll();
  };

  static getListCohorts = async (params) => {
    const instance = new CohortService();
    return await instance.getList(params);
  };

  static getCohortById = async (id) => {
    const instance = new CohortService();
    return await instance.getById(id);
  };

  static createOrUpdateCohort = async (data, id = null) => {
    const instance = new CohortService();
    return await instance.createOrUpdate(data, id);
  };

  static deleteCohort = async (id) => {
    const instance = new CohortService();
    const tx = await db.sequelize.transaction();
    try {
      const existing = await instance.model.findByPk(id, { transaction: tx });
      if (!existing) {
        await tx.rollback();
        return {
          code: 404,
          success: false,
          message: "Không tìm thấy cohort để xóa",
          data: null,
        };
      }

      // Gỡ liên kết chi đoàn trước khi xóa cohort để tránh lỗi ràng buộc FK
      await YouthUnionBranch.update(
        { cohort_id: null, modified_at: new Date() },
        { where: { cohort_id: id }, transaction: tx }
      );

      await instance.model.destroy({ where: { id }, transaction: tx });
      await tx.commit();

      return {
        code: 200,
        success: true,
        message: "Xóa cohort thành công",
        data: { id },
      };
    } catch (error) {
      await tx.rollback();
      throw new Error(`Lỗi khi xóa cohort: ${error.message}`);
    }
  };

  static deleteManyCohorts = async (ids) => {
    if (!Array.isArray(ids) || ids.length === 0) {
      return {
        code: 400,
        success: false,
        message: "Danh sách ID không hợp lệ",
        data: null,
      };
    }

    const instance = new CohortService();
    const tx = await db.sequelize.transaction();
    try {
      const existing = await instance.model.findAll({
        where: { id: ids },
        attributes: ["id"],
        transaction: tx,
      });

      if (existing.length === 0) {
        await tx.rollback();
        return {
          code: 404,
          success: false,
          message: "Không tìm thấy cohort nào để xóa",
          data: null,
        };
      }

      const existingIds = existing.map((item) => item.id);

      await YouthUnionBranch.update(
        { cohort_id: null, modified_at: new Date() },
        { where: { cohort_id: { [Op.in]: existingIds } }, transaction: tx }
      );

      const deletedCount = await instance.model.destroy({
        where: { id: existingIds },
        transaction: tx,
      });

      await tx.commit();

      return {
        code: 200,
        success: true,
        message: `Xóa thành công ${deletedCount} cohort`,
        data: { deletedIds: existingIds, deletedCount },
      };
    } catch (error) {
      await tx.rollback();
      throw new Error(`Lỗi khi xóa nhiều cohort: ${error.message}`);
    }
  };

  static getSelectCohorts = async () => {
    const instance = new CohortService();
    return await instance.getSelect();
  };

  // ============================================================
  // CUSTOM METHODS - Thêm các phương thức đặc biệt cho Cohort ở đây
  // ============================================================

  /**
   * Ví dụ: Lấy cohort theo năm
   * @param {number} year - Năm bắt đầu
   * @returns {Promise<Object>}
   */
  static getCohortsByYear = async (year) => {
    const instance = new CohortService();
    try {
      const cohorts = await instance.model.findAll({
        where: { start_year: year },
        order: [["name", "ASC"]],
      });

      return {
        code: 200,
        success: true,
        message: `Lấy danh sách cohort năm ${year} thành công`,
        data: cohorts,
      };
    } catch (error) {
      throw new Error(`Lỗi khi lấy cohort theo năm: ${error.message}`);
    }
  };
}

module.exports = CohortService;
