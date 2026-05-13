"use strict";

const BaseService = require("./base.service");
const db = require("../models");
const bcrypt = require("bcrypt");
const { Op } = require("sequelize");

const YouthUnionMember = db.YouthUnionMember;
const MemberRole = db.MemberRole;
const Role = db.Role;
const YouthUnionMemberBranchHistory = db.YouthUnionMemberBranchHistory;
const YouthUnionBranch = db.YouthUnionBranch;
const YouthUnionMemberActivityMap = db.YouthUnionMemberActivityMap;

/**
 * YouthUnionMemberService - Service quản lý Đoàn viên
 * Kế thừa từ BaseService và bổ sung các phương thức đặc biệt
 */
class YouthUnionMemberService extends BaseService {
  constructor() {
    super(YouthUnionMember, {
      entityName: "đoàn viên",
      searchFields: ["user_name", "code", "full_name", "email", "student_code"],
      requiredFields: ["code", "full_name", "email"],
      uniqueFields: ["code", "email", "user_name"],
      selectFields: ["id", "code", "user_name", "full_name", "email"],
    });
  }

  // ============================================================
  // WRAPPER METHODS - Để giữ API tương thích
  // ============================================================

  static getAllYouthUnionMembers = async () => {
    const instance = new YouthUnionMemberService();
    return await instance.getAll([["created_at", "DESC"]]);
  };

  static getListYouthUnionMembers = async (params) => {
    const instance = new YouthUnionMemberService();
    return await instance.getList(params);
  };

  static getYouthUnionMemberById = async (id) => {
    const instance = new YouthUnionMemberService();
    return await instance.getById(id);
  };

  /** Convert string status → integer cho DB */
  static _statusToInt(status) {
    if (status === undefined || status === null) return undefined;
    if (typeof status === 'number') return status;
    const map = { inactive: 0, active: 1, graduated: 2, transferred: 3 };
    const n = map[String(status).toLowerCase().trim()];
    return n !== undefined ? n : (parseInt(status, 10) || 1);
  }

  /** Trích xuất YYYY-MM-DD từ ISO string (tránh timezone -1 ngày) */
  static _toDateOnly(value) {
    if (!value) return null;
    if (/^\d{4}-\d{2}-\d{2}$/.test(String(value))) return value;
    const d = new Date(value);
    if (isNaN(d)) return null;
    return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
  }

  static createOrUpdateYouthUnionMember = async (data, id = null) => {
    const action = id ? 'UPDATE' : 'CREATE';
    console.log(`\n${'='.repeat(60)}`);
    console.log(`[YouthUnionMemberService] ${action} id=${id}`);
    console.log('[YouthUnionMemberService] Raw payload from frontend:', JSON.stringify(data, null, 2));

    try {
      // ── Map camelCase → snake_case ────────────────────────────────────────
      const dbData = {};

      if (data.code      !== undefined) dbData.code       = data.code;
      if (data.fullName  !== undefined) dbData.full_name  = data.fullName;
      if (data.email     !== undefined) dbData.email      = data.email     || null;
      if (data.phoneNumber !== undefined) dbData.phone_number = data.phoneNumber || null;
      if (data.userName  !== undefined) dbData.user_name  = data.userName  || null;
      if (data.address   !== undefined) dbData.address    = data.address   || null;
      if (data.note      !== undefined) dbData.note       = data.note      || null;
      if (data.studentId !== undefined) dbData.student_code = data.studentId || null;
      if (data.avatarUrl !== undefined) dbData.avatar_url  = data.avatarUrl || null;

      // gender: DB BOOLEAN
      if (data.gender === true || data.gender === false) {
        dbData.gender = data.gender;
      }

      // date fields: tránh timezone shift
      if (data.dateOfBirth !== undefined) dbData.date_of_birth = YouthUnionMemberService._toDateOnly(data.dateOfBirth);
      if (data.joinDate    !== undefined) dbData.join_date      = YouthUnionMemberService._toDateOnly(data.joinDate);

      // position: lưu vào member table (chức vụ chính)
      if (data.position !== undefined) dbData.position = data.position || null;

      // status: LUÔN convert string → integer
      if (data.status !== undefined) {
        dbData.status = YouthUnionMemberService._statusToInt(data.status);
      }

      dbData.modified_at = new Date();
      if (!id) {
        dbData.created_at = new Date();
        dbData.created_by = data.createdBy || 1;
        dbData.modified_by = data.createdBy || 1;

        // Hash password nếu có
        if (data.password_hash) {
          dbData.password_hash = await bcrypt.hash(data.password_hash, 10);
        } else if (data.password) {
          dbData.password_hash = await bcrypt.hash(data.password, 10);
        }
      } else {
        dbData.modified_by = data.modifiedBy || 1;
      }

      console.log('[YouthUnionMemberService] Mapped DB data:', JSON.stringify(dbData, null, 2));

      let record;

      if (id) {
        // ── UPDATE ─────────────────────────────────────────────────────────
        const existing = await YouthUnionMember.findByPk(id);
        if (!existing) {
          return { code: 404, success: false, message: 'Không tìm thấy đoàn viên', data: null };
        }

        console.log(`[YouthUnionMemberService] Executing UPDATE WHERE id=${id}...`);
        await YouthUnionMember.update(dbData, { where: { id } });
        console.log(`[YouthUnionMemberService] UPDATE success`);

        // ── Cập nhật chi đoàn ───────────────────────────────────────────
        const branchId = parseInt(data.branchId, 10);
        if (branchId && !isNaN(branchId)) {
          console.log(`[YouthUnionMemberService] Updating branch history → branchId=${branchId}, position=${data.position}`);

          // Đóng bản ghi branch history hiện tại
          const closed = await YouthUnionMemberBranchHistory.update(
            { end_date: new Date(), modified_at: new Date() },
            { where: { member_id: id, end_date: null } }
          );
          console.log(`[YouthUnionMemberService] Closed ${closed[0]} old branch_history records`);

          // Tạo bản ghi mới
          const newHistory = await YouthUnionMemberBranchHistory.create({
            member_id:   id,
            branch_id:   branchId,
            position:    data.position || null,
            start_date:  new Date(),
            created_at:  new Date(),
            modified_at: new Date(),
          });
          console.log(`[YouthUnionMemberService] Created new branch_history id=${newHistory.id}`);
        } else {
          console.log(`[YouthUnionMemberService] No branchId provided (branchId=${data.branchId}), skip branch update`);
        }

        record = await YouthUnionMember.findByPk(id);
      } else {
        // ── CREATE ─────────────────────────────────────────────────────────
        console.log(`[YouthUnionMemberService] Executing INSERT...`);

        // Kiểm tra unique fields
        const uniqueFields = ['code', 'email', 'user_name'];
        for (const field of uniqueFields) {
          if (dbData[field]) {
            const exists = await YouthUnionMember.findOne({ where: { [field]: dbData[field] } });
            if (exists) {
              return { code: 409, success: false, message: `${field} đã tồn tại`, data: null };
            }
          }
        }

        record = await YouthUnionMember.create(dbData);
        console.log(`[YouthUnionMemberService] INSERT success id=${record.id}`);

        // Tạo branch history
        const branchId = parseInt(data.branchId, 10);
        if (branchId && !isNaN(branchId)) {
          console.log(`[YouthUnionMemberService] Creating branch history → branchId=${branchId}`);
          await YouthUnionMemberBranchHistory.create({
            member_id:   record.id,
            branch_id:   branchId,
            position:    data.position || null,
            start_date:  YouthUnionMemberService._toDateOnly(data.joinDate) || new Date(),
            created_at:  new Date(),
            modified_at: new Date(),
          });
        }
      }

      console.log('[YouthUnionMemberService] Done. Returning record:', record?.id);
      console.log(`${'='.repeat(60)}\n`);

      return {
        code: id ? 200 : 201,
        success: true,
        message: id ? 'Cập nhật đoàn viên thành công' : 'Tạo đoàn viên thành công',
        data: record,
      };
    } catch (error) {
      console.error(`[YouthUnionMemberService] ${action} ERROR:`, error.message);
      console.error(error.stack);
      throw error;
    }
  };

  static deleteYouthUnionMember = async (id) => {
    const instance = new YouthUnionMemberService();
    return await instance.delete(id);
  };

  static deleteManyYouthUnionMembers = async (ids) => {
    const instance = new YouthUnionMemberService();
    return await instance.deleteMany(ids);
  };

  static getSelectYouthUnionMembers = async () => {
    const instance = new YouthUnionMemberService();
    // Override order để sử dụng full_name thay vì name
    return await instance.getSelect([["full_name", "ASC"]]);
  };

  // ============================================================
  // MEMBER PROFILE & INFORMATION
  // ============================================================

  /**
   * Lấy thông tin đầy đủ của đoàn viên (bao gồm roles, branch history, activities)
   * @param {number} id - ID đoàn viên
   * @returns {Promise<Object>}
   */
  static getMemberFullProfile = async (id) => {
    try {
      const member = await YouthUnionMember.findByPk(id, {
        include: [
          {
            model: MemberRole,
            as: "roles",
            include: [
              {
                model: Role,
                as: "role",
                attributes: ["id", "name", "description"],
              },
            ],
          },
          {
            model: YouthUnionMemberBranchHistory,
            as: "branch_histories",
            include: [
              {
                model: YouthUnionBranch,
                as: "branch",
                attributes: ["id", "code", "name"],
              },
            ],
            order: [["start_date", "DESC"]],
          },
        ],
        attributes: { exclude: ["password_hash"] },
      });

      if (!member) {
        return {
          code: 404,
          success: false,
          message: "Không tìm thấy đoàn viên",
          data: null,
        };
      }

      return {
        code: 200,
        success: true,
        message: "Lấy thông tin đoàn viên thành công",
        data: member,
      };
    } catch (error) {
      throw new Error(`Lỗi khi lấy thông tin đoàn viên: ${error.message}`);
    }
  };

  /**
   * Tìm kiếm đoàn viên nâng cao
   * @param {Object} filters - Bộ lọc tìm kiếm
   * @returns {Promise<Object>}
   */
  static searchMembers = async ({
    page = 1,
    limit = 10,
    search = "",
    status = null,
    branchId = null,
    roleId = null,
    gender = null,
  }) => {
    try {
      const offset = (page - 1) * limit;
      let whereCondition = {};

      // Text search
      if (search) {
        whereCondition[Op.or] = [
          { full_name: { [Op.iLike]: `%${search}%` } },
          { code: { [Op.iLike]: `%${search}%` } },
          { email: { [Op.iLike]: `%${search}%` } },
          { student_code: { [Op.iLike]: `%${search}%` } },
        ];
      }

      // Status filter
      if (status !== null) {
        whereCondition.status = status;
      }

      // Gender filter
      if (gender !== null) {
        whereCondition.gender = gender;
      }

      // Include conditions
      const includeConditions = [];

      // Branch filter
      if (branchId) {
        includeConditions.push({
          model: YouthUnionMemberBranchHistory,
          as: "branch_histories",
          where: {
            branch_id: branchId,
            status: 1, // Active
          },
          required: true,
        });
      }

      // Role filter
      if (roleId) {
        includeConditions.push({
          model: MemberRole,
          as: "roles",
          where: { role_id: roleId },
          required: true,
        });
      }

      const { count, rows } = await YouthUnionMember.findAndCountAll({
        where: whereCondition,
        include: includeConditions.length > 0 ? includeConditions : undefined,
        attributes: { exclude: ["password_hash"] },
        order: [["created_at", "DESC"]],
        limit: parseInt(limit),
        offset: parseInt(offset),
        distinct: true,
      });

      return {
        code: 200,
        success: true,
        message: "Tìm kiếm đoàn viên thành công",
        data: {
          list: rows,
          pagination: {
            total: count,
            page: parseInt(page),
            limit: parseInt(limit),
            totalPages: Math.ceil(count / limit),
          },
        },
      };
    } catch (error) {
      throw new Error(`Lỗi khi tìm kiếm đoàn viên: ${error.message}`);
    }
  };

  /**
   * Lấy danh sách đoàn viên theo chi đoàn
   * @param {number} branchId - ID chi đoàn
   * @param {Object} params - Tham số phân trang
   * @returns {Promise<Object>}
   */
  static getMembersByBranch = async (branchId, { page = 1, limit = 10 }) => {
    try {
      const offset = (page - 1) * limit;

      const { count, rows } = await YouthUnionMember.findAndCountAll({
        include: [
          {
            model: YouthUnionMemberBranchHistory,
            as: "branch_histories",
            where: {
              branch_id: branchId,
              status: 1, // Active
            },
            required: true,
            include: [
              {
                model: YouthUnionBranch,
                as: "branch",
                attributes: ["id", "code", "name"],
              },
            ],
          },
          {
            model: MemberRole,
            as: "roles",
            include: [
              {
                model: Role,
                as: "role",
                attributes: ["id", "name"],
              },
            ],
          },
        ],
        attributes: { exclude: ["password_hash"] },
        order: [["full_name", "ASC"]],
        limit: parseInt(limit),
        offset: parseInt(offset),
        distinct: true,
      });

      return {
        code: 200,
        success: true,
        message: "Lấy danh sách đoàn viên theo chi đoàn thành công",
        data: {
          list: rows,
          pagination: {
            total: count,
            page: parseInt(page),
            limit: parseInt(limit),
            totalPages: Math.ceil(count / limit),
          },
        },
      };
    } catch (error) {
      throw new Error(
        `Lỗi khi lấy danh sách đoàn viên theo chi đoàn: ${error.message}`
      );
    }
  };

  /**
   * Cập nhật trạng thái đoàn viên
   * @param {number} id - ID đoàn viên
   * @param {number} status - Trạng thái mới
   * @returns {Promise<Object>}
   */
  static updateMemberStatus = async (id, status) => {
    try {
      const member = await YouthUnionMember.findByPk(id);

      if (!member) {
        return {
          code: 404,
          success: false,
          message: "Không tìm thấy đoàn viên",
          data: null,
        };
      }

      await member.update({ status });

      return {
        code: 200,
        success: true,
        message: "Cập nhật trạng thái đoàn viên thành công",
        data: member,
      };
    } catch (error) {
      throw new Error(`Lỗi khi cập nhật trạng thái: ${error.message}`);
    }
  };

  /**
   * Lấy thống kê đoàn viên
   * @returns {Promise<Object>}
   */
  static getMemberStatistics = async () => {
    try {
      const total = await YouthUnionMember.count();
      const active = await YouthUnionMember.count({ where: { status: 1 } });
      const inactive = await YouthUnionMember.count({ where: { status: 0 } });

      const male = await YouthUnionMember.count({ where: { gender: true } });
      const female = await YouthUnionMember.count({ where: { gender: false } });

      // Count members by branch
      const membersByBranch = await YouthUnionMemberBranchHistory.findAll({
        where: { status: 1 },
        attributes: [
          "branch_id",
          [db.sequelize.fn("COUNT", db.sequelize.col("member_id")), "count"],
        ],
        include: [
          {
            model: YouthUnionBranch,
            as: "branch",
            attributes: ["name"],
          },
        ],
        group: ["branch_id", "branch.id", "branch.name"],
      });

      return {
        code: 200,
        success: true,
        message: "Lấy thống kê đoàn viên thành công",
        data: {
          total,
          active,
          inactive,
          male,
          female,
          byBranch: membersByBranch,
        },
      };
    } catch (error) {
      throw new Error(`Lỗi khi lấy thống kê đoàn viên: ${error.message}`);
    }
  };

  /**
   * Lấy lịch sử hoạt động của đoàn viên
   * @param {number} memberId - ID đoàn viên
   * @param {Object} params - Tham số phân trang
   * @returns {Promise<Object>}
   */
  static getMemberActivityHistory = async (
    memberId,
    { page = 1, limit = 10 }
  ) => {
    try {
      const offset = (page - 1) * limit;

      const { count, rows } = await YouthUnionMemberActivityMap.findAndCountAll(
        {
          where: { member_id: memberId },
          include: [
            {
              model: db.Activity,
              as: "activity",
              attributes: [
                "id",
                "code",
                "name",
                "start_date",
                "end_date",
                "location",
              ],
            },
          ],
          order: [["created_at", "DESC"]],
          limit: parseInt(limit),
          offset: parseInt(offset),
        }
      );

      return {
        code: 200,
        success: true,
        message: "Lấy lịch sử hoạt động thành công",
        data: {
          list: rows,
          pagination: {
            total: count,
            page: parseInt(page),
            limit: parseInt(limit),
            totalPages: Math.ceil(count / limit),
          },
        },
      };
    } catch (error) {
      throw new Error(`Lỗi khi lấy lịch sử hoạt động: ${error.message}`);
    }
  };
}

module.exports = YouthUnionMemberService;
