"use strict";

const BaseService = require("./base.service");
const db = require("../models");
const Activity = db.Activity;
const YouthUnionMemberActivityMap = db.YouthUnionMemberActivityMap;
const YouthUnionMember = db.YouthUnionMember;
const { Op } = require("sequelize");
const jwt = require("jsonwebtoken");

const QR_TOKEN_SECRET = process.env.JWT_QR_SECRET || "qr_secret_key";
const QR_TOKEN_TTL_MS = {
  attendance: 6 * 60 * 60 * 1000,
  register: 7 * 24 * 60 * 60 * 1000,
};

/**
 * Chuẩn hóa payload từ frontend (camelCase) sang snake_case cho DB.
 * Chỉ ghi các cột gốc luôn có trong bảng activities (an toàn trước khi chạy migration).
 * Gọi ở module-level để tránh lỗi this-binding trong static arrow functions.
 */
function normalizeActivityPayload(payload) {
  const result = {};

  // ── Cột gốc (luôn tồn tại trong DB) ────────────────────────────────────
  if (payload.code        !== undefined) result.code        = payload.code;
  if (payload.name        !== undefined) result.name        = payload.name;
  if (payload.description !== undefined) result.description = payload.description || null;
  if (payload.location    !== undefined) result.location    = payload.location    || null;

  // Boolean: is_required
  const req = payload.is_required ?? payload.isRequired;
  if (req !== undefined) result.is_required = Boolean(req);

  // Thời gian (frontend gửi camelCase hoặc snake_case)
  const startDate = payload.start_date ?? payload.startDate;
  const endDate   = payload.end_date   ?? payload.endDate;
  if (startDate !== undefined) result.start_date = startDate || null;
  if (endDate   !== undefined) result.end_date   = endDate   || null;

  // ── Các cột mở rộng (Cần check migration hoặc try-catch) ───────────────
  const actType = payload.activity_type ?? payload.activityType;
  if (actType !== undefined) result.activity_type = actType || null;

  const maxP = payload.max_participants ?? payload.maxParticipants;
  if (maxP !== undefined) result.max_participants = maxP ?? null;
  const ctxh = payload.ctxh_point ?? payload.ctxhPoint;
  if (ctxh !== undefined) result.ctxh_point = Number(ctxh) || 0;

  if (payload.status    !== undefined) result.status    = payload.status    || "planned";
  if (payload.organizer !== undefined) result.organizer = payload.organizer || null;

  result.modified_at = new Date();
  return result;
}

/**
 * ActivityService - Service quản lý Activity (Hoạt động)
 * Kế thừa từ BaseService và bổ sung các phương thức đặc biệt
 */
class ActivityService extends BaseService {
  constructor() {
    super(Activity, {
      entityName: "hoạt động",
      searchFields: ["name", "code", "location"], // Các trường để search
      requiredFields: ["code", "name", "start_date"], // Các trường bắt buộc
      uniqueFields: ["code"], // Các trường unique cần check
      selectFields: ["id", "code", "name", "start_date", "end_date"], // Các trường cho dropdown/select
    });
  }

  // ============================================================
  // WRAPPER METHODS - Để giữ API tương thích
  // ============================================================

  static getAllActivities = async () => {
    const instance = new ActivityService();
    return await instance.getAll([["start_date", "DESC"]]);
  };

  static getListActivities = async (params) => {
    const instance = new ActivityService();
    return await instance.getList(params);
  };

  static getActivityById = async (id) => {
    const instance = new ActivityService();
    return await instance.getById(id);
  };

  static createOrUpdateActivity = async (payload, id = null) => {
    // Gọi module-level function để tránh lỗi this-binding
    const data = normalizeActivityPayload(payload);

    if (id) {
      const found = await Activity.findByPk(id);
      if (!found) {
        return { code: 404, success: false, message: "Không tìm thấy hoạt động", data: null };
      }
      // Dùng try-catch riêng để bắt lỗi unknown column (trước khi chạy migration)
      try {
        await Activity.update(data, { where: { id } });
      } catch (dbErr) {
        // Nếu cột chưa tồn tại trong DB → chỉ update các cột cơ bản
        if (dbErr.message && dbErr.message.includes('column')) {
          const safeData = {};
          ['code','name','description','location','start_date','end_date','is_required','modified_at']
            .forEach(k => { if (data[k] !== undefined) safeData[k] = data[k]; });
          await Activity.update(safeData, { where: { id } });
        } else {
          throw dbErr;
        }
      }
      const updated = await Activity.findByPk(id);
      return { code: 200, success: true, message: "Cập nhật hoạt động thành công", data: updated };
    }

    const created = await Activity.create({
      ...data,
      created_at: new Date(),
    });

    return { code: 201, success: true, message: "Tạo hoạt động thành công", data: created };
  };

  static deleteActivity = async (id) => {
    const instance = new ActivityService();
    return await instance.delete(id);
  };

  static deleteManyActivities = async (ids) => {
    const instance = new ActivityService();
    return await instance.deleteMany(ids);
  };

  static getSelectActivities = async () => {
    const instance = new ActivityService();
    return await instance.getSelect();
  };

  // ============================================================
  // CUSTOM METHODS - Các phương thức đặc biệt cho Activity
  // ============================================================

  /**
   * Lấy danh sách hoạt động theo khoảng thời gian
   * @param {Date} startDate - Ngày bắt đầu
   * @param {Date} endDate - Ngày kết thúc
   * @returns {Promise<Object>}
   */
  static getActivitiesByDateRange = async (startDate, endDate) => {
    try {
      const activities = await Activity.findAll({
        where: {
          start_date: {
            [Op.gte]: startDate,
            [Op.lte]: endDate,
          },
        },
        order: [["start_date", "ASC"]],
      });

      return {
        code: 200,
        success: true,
        message: "Lấy danh sách hoạt động theo khoảng thời gian thành công",
        data: activities,
      };
    } catch (error) {
      throw new Error(
        `Lỗi khi lấy hoạt động theo khoảng thời gian: ${error.message}`
      );
    }
  };

  /**
   * Lấy danh sách hoạt động sắp diễn ra
   * @param {number} limit - Số lượng hoạt động (default: 10)
   * @returns {Promise<Object>}
   */
  static getUpcomingActivities = async (limit = 10) => {
    try {
      const activities = await Activity.findAll({
        where: {
          start_date: {
            [Op.gte]: new Date(),
          },
        },
        order: [["start_date", "ASC"]],
        limit: parseInt(limit),
      });

      return {
        code: 200,
        success: true,
        message: "Lấy danh sách hoạt động sắp diễn ra thành công",
        data: activities,
      };
    } catch (error) {
      throw new Error(`Lỗi khi lấy hoạt động sắp diễn ra: ${error.message}`);
    }
  };

  /**
   * Lấy danh sách hoạt động đã kết thúc
   * @param {number} page - Trang hiện tại
   * @param {number} limit - Số lượng items mỗi trang
   * @returns {Promise<Object>}
   */
  static getPastActivities = async ({ page = 1, limit = 10 }) => {
    try {
      const offset = (page - 1) * limit;
      const { count, rows } = await Activity.findAndCountAll({
        where: {
          end_date: {
            [Op.lt]: new Date(),
          },
        },
        order: [["end_date", "DESC"]],
        limit: parseInt(limit),
        offset: parseInt(offset),
      });

      return {
        code: 200,
        success: true,
        message: "Lấy danh sách hoạt động đã kết thúc thành công",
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
      throw new Error(`Lỗi khi lấy hoạt động đã kết thúc: ${error.message}`);
    }
  };

  // ============================================================
  // REGISTRATION METHODS - Đăng ký hoạt động
  // ============================================================

  /**
   * Đăng ký thành viên vào hoạt động
   * @param {number} activityId - ID hoạt động
   * @param {number} memberId - ID thành viên
   * @param {string} code - Mã đăng ký (optional)
   * @returns {Promise<Object>}
   */
  static registerMemberToActivity = async (
    activityId,
    memberId,
    code = null
  ) => {
    try {
      // Kiểm tra hoạt động có tồn tại không
      const activity = await Activity.findByPk(activityId);
      if (!activity) {
        return {
          code: 404,
          success: false,
          message: "Hoạt động không tồn tại",
          data: null,
        };
      }

      // Kiểm tra thành viên có tồn tại không
      const member = await YouthUnionMember.findByPk(memberId);
      if (!member) {
        return {
          code: 404,
          success: false,
          message: "Thành viên không tồn tại",
          data: null,
        };
      }

      // Kiểm tra đã đăng ký chưa
      const existingRegistration = await YouthUnionMemberActivityMap.findOne({
        where: {
          activity_id: activityId,
          member_id: memberId,
        },
      });

      if (existingRegistration) {
        return {
          code: 400,
          success: false,
          message: "Thành viên đã đăng ký hoạt động này rồi",
          data: null,
        };
      }

      // Tạo đăng ký mới
      const registration = await YouthUnionMemberActivityMap.create({
        activity_id: activityId,
        member_id: memberId,
        code: code || `REG-${activityId}-${memberId}-${Date.now()}`,
        checking_attendence: 0, // 0: Chưa điểm danh
      });

      return {
        code: 201,
        success: true,
        message: "Đăng ký hoạt động thành công",
        data: registration,
      };
    } catch (error) {
      throw new Error(`Lỗi khi đăng ký hoạt động: ${error.message}`);
    }
  };

  static getPublicActivityById = async (id) => {
    try {
      const activity = await Activity.findByPk(id, {
        attributes: [
          "id",
          "code",
          "name",
          "description",
          "start_date",
          "end_date",
          "location",
          "ctxh_point",
          "max_participants",
          "current_participants",
          "status",
        ],
      });

      if (!activity) {
        return {
          code: 404,
          success: false,
          message: "Không tìm thấy hoạt động",
          data: null,
        };
      }

      return {
        code: 200,
        success: true,
        message: "Lấy thông tin hoạt động thành công",
        data: activity,
      };
    } catch (error) {
      throw new Error(`Lỗi khi lấy thông tin hoạt động public: ${error.message}`);
    }
  };

  static registerFromPublicForm = async (activityId, payload = {}) => {
    try {
      const studentCode = String(payload.studentCode || "").trim();
      const fullName = String(payload.fullName || "").trim();
      const email = String(payload.email || "").trim();
      const phoneNumber = String(payload.phoneNumber || "").trim();

      if (!studentCode || !fullName) {
        return {
          code: 400,
          success: false,
          message: "Thiếu thông tin bắt buộc",
          data: null,
        };
      }

      const activity = await Activity.findByPk(activityId);
      if (!activity) {
        return {
          code: 404,
          success: false,
          message: "Hoạt động không tồn tại",
          data: null,
        };
      }

      let member = await YouthUnionMember.findOne({
        where: {
          [Op.or]: [{ student_code: studentCode }, { code: studentCode }],
        },
      });

      if (!member) {
        member = await YouthUnionMember.create({
          code: studentCode,
          student_code: studentCode,
          full_name: fullName,
          email: email || null,
          phone_number: phoneNumber || null,
          status: 1,
          join_date: new Date(),
          created_at: new Date(),
          modified_at: new Date(),
        });
      } else {
        const patch = {};
        if (fullName && !member.full_name) patch.full_name = fullName;
        if (email && !member.email) patch.email = email;
        if (phoneNumber && !member.phone_number) patch.phone_number = phoneNumber;
        if (Object.keys(patch).length > 0) {
          patch.modified_at = new Date();
          await YouthUnionMember.update(patch, { where: { id: member.id } });
        }
      }

      return await ActivityService.registerMemberToActivity(activityId, member.id);
    } catch (error) {
      throw new Error(`Lỗi khi đăng ký từ form public: ${error.message}`);
    }
  };

  /**
   * Tạo QR token cho hoạt động (đăng ký hoặc điểm danh)
   */
  static generateQRCodeToken = async (activityId, type = "attendance") => {
    try {
      const activity = await Activity.findByPk(activityId);
      if (!activity) {
        return {
          code: 404,
          success: false,
          message: "Hoạt động không tồn tại",
          data: null,
        };
      }

      const tokenType = type === "register" ? "register" : "attendance";
      const ttlMs = QR_TOKEN_TTL_MS[tokenType] || QR_TOKEN_TTL_MS.attendance;
      const expiresIn = Math.max(1, Math.floor(ttlMs / 1000));

      const token = jwt.sign(
        { activityId: Number(activityId), type: tokenType },
        QR_TOKEN_SECRET,
        { expiresIn }
      );

      return {
        code: 200,
        success: true,
        message: "Tạo QR token thành công",
        data: {
          token,
          expiresAt: new Date(Date.now() + ttlMs).toISOString(),
        },
      };
    } catch (error) {
      throw new Error(`Lỗi khi tạo QR token: ${error.message}`);
    }
  };

  static verifyQRCodeToken = (token, activityId, type) => {
    try {
      const payload = jwt.verify(token, QR_TOKEN_SECRET);
      if (String(payload.activityId) !== String(activityId)) {
        return { valid: false, message: "QR token không khớp hoạt động" };
      }
      if (payload.type !== type) {
        return { valid: false, message: "QR token không hợp lệ" };
      }
      return { valid: true, payload };
    } catch (error) {
      return { valid: false, message: "QR token không hợp lệ hoặc đã hết hạn" };
    }
  };

  /**
   * Check-in qua QR token
   */
  static checkInViaQR = async (activityId, memberId, token) => {
    const validation = ActivityService.verifyQRCodeToken(
      token,
      activityId,
      "attendance"
    );

    if (!validation.valid) {
      return {
        code: 400,
        success: false,
        message: validation.message,
        data: null,
      };
    }

    return await ActivityService.checkInMember(activityId, memberId);
  };

  /**
   * Hủy đăng ký hoạt động
   * @param {number} activityId - ID hoạt động
   * @param {number} memberId - ID thành viên
   * @returns {Promise<Object>}
   */
  static unregisterMemberFromActivity = async (activityId, memberId) => {
    try {
      const registration = await YouthUnionMemberActivityMap.findOne({
        where: {
          activity_id: activityId,
          member_id: memberId,
        },
      });

      if (!registration) {
        return {
          code: 404,
          success: false,
          message: "Không tìm thấy đăng ký hoạt động",
          data: null,
        };
      }

      await registration.destroy();

      return {
        code: 200,
        success: true,
        message: "Hủy đăng ký hoạt động thành công",
        data: null,
      };
    } catch (error) {
      throw new Error(`Lỗi khi hủy đăng ký hoạt động: ${error.message}`);
    }
  };

  /**
   * Lấy danh sách thành viên đã đăng ký hoạt động
   * @param {number} activityId - ID hoạt động
   * @param {Object} params - Tham số phân trang và tìm kiếm
   * @returns {Promise<Object>}
   */
  static getRegisteredMembers = async (
    activityId,
    { page = 1, limit = 10, search = "" }
  ) => {
    try {
      const offset = (page - 1) * limit;

      // Build where condition cho member
      let memberWhere = {};
      if (search) {
        memberWhere[Op.or] = [
          { full_name: { [Op.iLike]: `%${search}%` } },
          { code: { [Op.iLike]: `%${search}%` } },
          { student_code: { [Op.iLike]: `%${search}%` } },
        ];
      }

      const { count, rows } = await YouthUnionMemberActivityMap.findAndCountAll(
        {
          where: { activity_id: activityId },
          include: [
            {
              model: YouthUnionMember,
              as: "member",
              where: memberWhere,
              attributes: [
                "id",
                "code",
                "full_name",
                "email",
                "phone_number",
                "student_code",
                "avatar_url",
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
        message: "Lấy danh sách thành viên đã đăng ký thành công",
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
        `Lỗi khi lấy danh sách thành viên đã đăng ký: ${error.message}`
      );
    }
  };

  /**
   * Lấy danh sách hoạt động mà thành viên đã đăng ký
   * @param {number} memberId - ID thành viên
   * @param {Object} params - Tham số phân trang
   * @returns {Promise<Object>}
   */
  static getMemberActivities = async (memberId, { page = 1, limit = 10 }) => {
    try {
      const offset = (page - 1) * limit;

      const { count, rows } = await YouthUnionMemberActivityMap.findAndCountAll(
        {
          where: { member_id: memberId },
          include: [
            {
              model: Activity,
              as: "activity",
              attributes: [
                "id",
                "code",
                "name",
                "start_date",
                "end_date",
                "location",
                "description",
                "is_required",
                "ctxh_point",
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
        message: "Lấy danh sách hoạt động của thành viên thành công",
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
        `Lỗi khi lấy danh sách hoạt động của thành viên: ${error.message}`
      );
    }
  };

  // ============================================================
  // ATTENDANCE METHODS - Điểm danh
  // ============================================================

  /**
   * Check-in cho thành viên
   * @param {number} activityId - ID hoạt động
   * @param {number} memberId - ID thành viên
   * @returns {Promise<Object>}
   */
  static checkInMember = async (activityId, memberId) => {
    try {
      const registration = await YouthUnionMemberActivityMap.findOne({
        where: {
          activity_id: activityId,
          member_id: memberId,
        },
      });

      if (!registration) {
        return {
          code: 404,
          success: false,
          message: "Thành viên chưa đăng ký hoạt động này",
          data: null,
        };
      }

      if (registration.check_in) {
        return {
          code: 400,
          success: false,
          message: "Thành viên đã check-in rồi",
          data: registration,
        };
      }

      await registration.update({
        check_in: new Date(),
        checking_attendence: 1, // 1: Đã check-in
      });

      return {
        code: 200,
        success: true,
        message: "Check-in thành công",
        data: registration,
      };
    } catch (error) {
      throw new Error(`Lỗi khi check-in: ${error.message}`);
    }
  };

  /**
   * Check-out cho thành viên
   * @param {number} activityId - ID hoạt động
   * @param {number} memberId - ID thành viên
   * @returns {Promise<Object>}
   */
  static checkOutMember = async (activityId, memberId) => {
    try {
      const registration = await YouthUnionMemberActivityMap.findOne({
        where: {
          activity_id: activityId,
          member_id: memberId,
        },
      });

      if (!registration) {
        return {
          code: 404,
          success: false,
          message: "Thành viên chưa đăng ký hoạt động này",
          data: null,
        };
      }

      if (!registration.check_in) {
        return {
          code: 400,
          success: false,
          message: "Thành viên chưa check-in",
          data: registration,
        };
      }

      if (registration.check_out) {
        return {
          code: 400,
          success: false,
          message: "Thành viên đã check-out rồi",
          data: registration,
        };
      }

      await registration.update({
        check_out: new Date(),
        checking_attendence: 2, // 2: Đã check-out (hoàn thành)
      });

      return {
        code: 200,
        success: true,
        message: "Check-out thành công",
        data: registration,
      };
    } catch (error) {
      throw new Error(`Lỗi khi check-out: ${error.message}`);
    }
  };

  /**
   * Cập nhật trạng thái điểm danh
   * @param {number} activityId - ID hoạt động
   * @param {number} memberId - ID thành viên
   * @param {number} status - Trạng thái (0: Vắng, 1: Có mặt, 2: Có phép, 3: Trễ)
   * @returns {Promise<Object>}
   */
  static updateAttendanceStatus = async (activityId, memberId, status) => {
    try {
      const registration = await YouthUnionMemberActivityMap.findOne({
        where: {
          activity_id: activityId,
          member_id: memberId,
        },
      });

      if (!registration) {
        return {
          code: 404,
          success: false,
          message: "Thành viên chưa đăng ký hoạt động này",
          data: null,
        };
      }

      await registration.update({
        checking_attendence: status,
      });

      const statusText = {
        0: "Vắng",
        1: "Có mặt",
        2: "Có phép",
        3: "Trễ",
      };

      return {
        code: 200,
        success: true,
        message: `Cập nhật trạng thái điểm danh thành công: ${statusText[status]}`,
        data: registration,
      };
    } catch (error) {
      throw new Error(
        `Lỗi khi cập nhật trạng thái điểm danh: ${error.message}`
      );
    }
  };

  /**
   * Lấy thống kê điểm danh của hoạt động
   * @param {number} activityId - ID hoạt động
   * @returns {Promise<Object>}
   */
  static getAttendanceStatistics = async (activityId) => {
    try {
      const registrations = await YouthUnionMemberActivityMap.findAll({
        where: { activity_id: activityId },
      });

      const total = registrations.length;
      const checkedIn = registrations.filter((r) => r.check_in).length;
      const checkedOut = registrations.filter((r) => r.check_out).length;
      const notCheckedIn = total - checkedIn;

      // Thống kê theo trạng thái
      const statusStats = {
        absent: registrations.filter((r) => r.checking_attendence === 0).length, // Vắng
        present: registrations.filter((r) => r.checking_attendence === 1)
          .length, // Có mặt
        excused: registrations.filter((r) => r.checking_attendence === 2)
          .length, // Có phép
        late: registrations.filter((r) => r.checking_attendence === 3).length, // Trễ
      };

      return {
        code: 200,
        success: true,
        message: "Lấy thống kê điểm danh thành công",
        data: {
          total,
          checkedIn,
          checkedOut,
          notCheckedIn,
          attendanceRate:
            total > 0 ? ((checkedIn / total) * 100).toFixed(2) : 0,
          statusStats,
        },
      };
    } catch (error) {
      throw new Error(`Lỗi khi lấy thống kê điểm danh: ${error.message}`);
    }
  };

  /**
   * Check-in hàng loạt
   * @param {number} activityId - ID hoạt động
   * @param {Array<number>} memberIds - Danh sách ID thành viên
   * @returns {Promise<Object>}
   */
  static bulkCheckIn = async (activityId, memberIds) => {
    try {
      const results = {
        success: [],
        failed: [],
      };

      for (const memberId of memberIds) {
        try {
          const result = await this.checkInMember(activityId, memberId);
          if (result.success) {
            results.success.push(memberId);
          } else {
            results.failed.push({ memberId, reason: result.message });
          }
        } catch (error) {
          results.failed.push({ memberId, reason: error.message });
        }
      }

      return {
        code: 200,
        success: true,
        message: `Check-in hàng loạt hoàn tất. Thành công: ${results.success.length}, Thất bại: ${results.failed.length}`,
        data: results,
      };
    } catch (error) {
      throw new Error(`Lỗi khi check-in hàng loạt: ${error.message}`);
    }
  };

  static approveRegistration = async (id) => {
    await YouthUnionMemberActivityMap.update(
      { approval_status: "approved", modified_at: new Date() },
      { where: { id } }
    );
    return { code: 200, success: true, message: "Duyệt đăng ký thành công", data: { id } };
  };

  static rejectRegistration = async (id, note) => {
    await YouthUnionMemberActivityMap.update(
      { approval_status: "rejected", note: note || null, modified_at: new Date() },
      { where: { id } }
    );
    return { code: 200, success: true, message: "Từ chối đăng ký thành công", data: { id } };
  };

  static archiveRegistration = async (id) => {
    await YouthUnionMemberActivityMap.update(
      { is_archived: true, modified_at: new Date() },
      { where: { id } }
    );
    return { code: 200, success: true, message: "Lưu trữ đăng ký thành công", data: { id } };
  };

  static unarchiveRegistration = async (id) => {
    await YouthUnionMemberActivityMap.update(
      { is_archived: false, modified_at: new Date() },
      { where: { id } }
    );
    return { code: 200, success: true, message: "Hủy lưu trữ đăng ký thành công", data: { id } };
  };

  /**
   * Lấy hoạt động theo student_code (dùng cho frontend StudentActivitiesLookup)
   * GET /activity/member-activities?studentId=DV45A001&page=1&limit=100
   */
  static getActivitiesByStudentId = async (studentId, { page = 1, limit = 100 } = {}) => {
    try {
      if (!studentId) {
        return { code: 400, success: false, message: "Thiếu studentId", data: [] };
      }

      // Tìm thành viên theo student_code
      const member = await YouthUnionMember.findOne({
        where: {
          [Op.or]: [
            { student_code: { [Op.iLike]: `%${studentId}%` } },
            { code: { [Op.iLike]: `%${studentId}%` } },
          ],
        },
        attributes: ["id", "code", "full_name", "student_code"],
      });

      if (!member) {
        return { code: 200, success: true, message: "Không tìm thấy thành viên", data: [] };
      }

      const offset = (Number(page) - 1) * Number(limit);

      const rows = await YouthUnionMemberActivityMap.findAll({
        where: { member_id: member.id },
        include: [
          {
            model: Activity,
            as: "activity",
            attributes: ["id", "code", "name", "start_date", "end_date", "location", "description", "is_required", "activity_type"],
          },
        ],
        order: [["created_at", "DESC"]],
        limit: Number(limit),
        offset,
      });

      // Map về format mà frontend mapActivityFromApi hiểu
      const mapped = rows
        .filter((r) => r.activity)
        .map((r) => {
          const act = r.activity;
          return {
            id: act.id,
            name: act.name,
            title: act.name,
            start_date: act.start_date,
            end_date: act.end_date,
            location: act.location || "Chưa cập nhật",
            description: act.description || "",
            attended: r.checking_attendence >= 1,
            isAttended: r.checking_attendence >= 1,
            attendanceStatus: r.checking_attendence >= 1 ? "present" : "absent",
            points: act.is_required ? 10 : 5,
            activity_type: act.activity_type,
            code: act.code,
          };
        });

      return {
        code: 200,
        success: true,
        message: "Lấy danh sách hoạt động thành công",
        data: mapped,
      };
    } catch (error) {
      throw new Error(`Lỗi khi lấy hoạt động theo studentId: ${error.message}`);
    }
  };

}


module.exports = ActivityService;
