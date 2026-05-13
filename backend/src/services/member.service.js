"use strict";

const db = require("../models");
const { Op, QueryTypes } = require("sequelize");

const Member = db.YouthUnionMember;
const Branch = db.YouthUnionBranch;
const Cohort = db.Cohort;
const MemberBranchHistory = db.YouthUnionMemberBranchHistory;

const toInt = (value, fallback) => {
  const parsed = parseInt(value, 10);
  return Number.isNaN(parsed) ? fallback : parsed;
};

/**
 * Chuyển string status → số nguyên để lưu vào DB.
 * Nếu đã là số (0/1/2/3) thì giữ nguyên.
 */
const statusToInt = (status) => {
  if (status === undefined || status === null) return undefined;
  if (typeof status === 'number') return status;
  switch (String(status).toLowerCase().trim()) {
    case 'inactive':    return 0;
    case 'active':      return 1;
    case 'graduated':   return 2;
    case 'transferred': return 3;
    default: {
      const n = parseInt(status, 10);
      return Number.isNaN(n) ? 1 : n; // fallback: active
    }
  }
};

/**
 * Convert DB integer status → string cho frontend
 */
const statusToString = (status) => {
  switch (parseInt(status, 10)) {
    case 0: return 'inactive';
    case 1: return 'active';
    case 2: return 'graduated';
    case 3: return 'transferred';
    default: return typeof status === 'string' ? status : 'active';
  }
};

/**
 * Trích xuất phần ngày (YYYY-MM-DD) từ ISO string để tránh lệch timezone.
 * VD: '2024-01-15T17:00:00.000Z' (UTC+7 submit) → '2024-01-15'
 */
const toDateOnly = (value) => {
  if (!value) return null;
  if (typeof value === 'string') {
    // Nếu đã là dạng YYYY-MM-DD thì dùng luôn
    if (/^\d{4}-\d{2}-\d{2}$/.test(value)) return value;
    // Lấy phần ngày theo local time (không dùng UTC)
    const d = new Date(value);
    const yyyy = d.getFullYear();
    const mm   = String(d.getMonth() + 1).padStart(2, '0');
    const dd   = String(d.getDate()).padStart(2, '0');
    return `${yyyy}-${mm}-${dd}`;
  }
  return value;
};


const formatMember = (row) => ({
  id: row.id,
  code: row.code,
  fullName: row.full_name,
  email: row.email || "",
  phoneNumber: row.phone_number || "",
  studentId: row.student_code || "",
  dateOfBirth: row.date_of_birth,
  gender: row.gender,
  joinDate: row.join_date,
  // Luôn trả về string để frontend xử lý nhất quán
  status: statusToString(row.status),
  // position: ưu tiên từ branch history (JOIN), fallback về member.position
  position: row.branch_position || row.position || null,
  address: row.address || "",
  avatar: row.avatar_url || "",
  branchId: row.branch_id || null,
  cohortId: row.cohort_id || null,
  createdAt: row.created_at,
  updatedAt: row.modified_at,
  branch:
    row.branch_id && row.branch_name
      ? {
          id: row.branch_id,
          code: row.branch_code,
          name: row.branch_name,
        }
      : undefined,
  cohort:
    row.cohort_id && row.cohort_name
      ? {
          id: row.cohort_id,
          code: row.cohort_code,
          name: row.cohort_name,
        }
      : undefined,
});



class MemberService {
  static getAllMembers = async () => {
    try {
      const members = await db.sequelize.query(
        `
        SELECT m.*,
               h.branch_id, h.position AS branch_position,
               b.code AS branch_code, b.name AS branch_name,
               c.id AS cohort_id, c.code AS cohort_code, c.name AS cohort_name
        FROM youth_union_members m
        LEFT JOIN youth_union_member_branch_history h
          ON h.member_id = m.id AND h.end_date IS NULL
        LEFT JOIN youth_union_branches b ON b.id = h.branch_id
        LEFT JOIN cohorts c ON c.id = b.cohort_id
        ORDER BY m.created_at DESC
        `,
        { type: QueryTypes.SELECT }
      );


      return {
        code: 200,
        success: true,
        message: "Lấy danh sách đoàn viên thành công",
        data: members.map(formatMember),
      };
    } catch (error) {
      throw new Error(`Lỗi khi lấy danh sách đoàn viên: ${error.message}`);
    }
  };

  static getListMembers = async ({ page = 1, limit = 10, search = '', branchId, status } = {}) => {
    try {
      const currentPage = toInt(page, 1);
      const itemPerPage = toInt(limit, 10);
      const offset      = (currentPage - 1) * itemPerPage;

      // ── Xây dựng điều kiện WHERE động ────────────────────────────────────
      const conditions = [];
      const replacements = {};

      if (search && search.trim()) {
        conditions.push(`(
          m.full_name    ILIKE '%' || :search || '%' OR
          m.code         ILIKE '%' || :search || '%' OR
          m.student_code ILIKE '%' || :search || '%' OR
          m.email        ILIKE '%' || :search || '%'
        )`);
        replacements.search = search.trim();
      }

      if (branchId) {
        conditions.push('h.branch_id = :branchId');
        replacements.branchId = parseInt(branchId, 10);
      }

      // status có thể là số nguyên (0/1/2/3)
      if (status !== undefined && status !== null && status !== '') {
        conditions.push('m.status = :status');
        replacements.status = parseInt(status, 10);
      }

      const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

      // ── Base query có JOIN branch ────────────────────────────────────────
      const baseJoin = `
        FROM youth_union_members m
        LEFT JOIN youth_union_member_branch_history h
          ON h.member_id = m.id AND h.end_date IS NULL
        LEFT JOIN youth_union_branches b ON b.id = h.branch_id
        LEFT JOIN cohorts c ON c.id = b.cohort_id
        ${whereClause}
      `;

      const [countRows, rows] = await Promise.all([
        db.sequelize.query(
          `SELECT COUNT(*) AS total ${baseJoin}`,
          { type: QueryTypes.SELECT, replacements }
        ),
        db.sequelize.query(
          `SELECT m.*,
                  h.branch_id,
                  h.position AS branch_position,
                  b.code AS branch_code, b.name AS branch_name,
                  c.id   AS cohort_id,  c.code AS cohort_code, c.name AS cohort_name
           ${baseJoin}
           ORDER BY m.created_at DESC
           LIMIT :limit OFFSET :offset`,
          { type: QueryTypes.SELECT, replacements: { ...replacements, limit: itemPerPage, offset } }
        ),
      ]);


      const totalItems = parseInt(countRows[0]?.total ?? 0, 10);

      return {
        code: 200,
        success: true,
        message: 'Lấy danh sách đoàn viên thành công',
        data: {
          list: rows.map(formatMember),
          pagination: {
            currentPage,
            itemsPerPage: itemPerPage,
            totalItems,
            totalPages: Math.ceil(totalItems / itemPerPage),
          },
        },
      };
    } catch (error) {
      throw new Error(`Lỗi khi lấy danh sách đoàn viên: ${error.message}`);
    }
  };

  static getSelectMembers = async () => {
    const rows = await Member.findAll({
      attributes: ["id", "code", "full_name"],
      order: [["full_name", "ASC"]],
    });

    return {
      code: 200,
      success: true,
      message: "Lấy danh sách đoàn viên cho select thành công",
      data: rows,
    };
  };

  static getMemberById = async (id) => {
    const member = await Member.findByPk(id);
    if (!member) {
      return { code: 404, success: false, message: "Không tìm thấy đoàn viên", data: null };
    }
    return {
      code: 200,
      success: true,
      message: "Lấy thông tin đoàn viên thành công",
      data: formatMember(member.toJSON()),
    };
  };

  static createMember = async (payload) => {
    try {
      const created = await Member.create({
        code:       payload.code,
        user_name:  payload.userName   || payload.email || null,
        email:      payload.email      || null,
        phone_number: payload.phoneNumber || payload.phone || null,
        full_name:  payload.fullName,
        gender:     (payload.gender === true || payload.gender === false) ? payload.gender : null,
        date_of_birth: toDateOnly(payload.dateOfBirth),
        join_date:     toDateOnly(payload.joinDate),
        position:   payload.position  || null,
        // status: convert string → integer
        status:     statusToInt(payload.status) ?? 1, // default: active
        note:       payload.note       || null,
        address:    payload.address    || null,
        student_code: payload.studentCode || payload.studentId || null,
        created_at:   new Date(),
        modified_at:  new Date(),
        created_by:   payload.created_by || 1,
        modified_by:  payload.created_by || 1,
      });

      if (payload.branchId) {
        await MemberBranchHistory.create({
          member_id:  created.id,
          branch_id:  payload.branchId,
          position:   '\u0110o\u00e0n vi\u00ean', // M\u1eb7c \u0111\u1ecbnh: m\u1ecdi th\u00e0nh vi\u00ean m\u1edbi l\u00e0 \u0110o\u00e0n vi\u00ean
          start_date: toDateOnly(payload.joinDate) || new Date(),
          created_at: new Date(),
          modified_at: new Date(),
        });
      }

      return {
        code: 201,
        success: true,
        message: 'Tạo đoàn viên thành công',
        data: formatMember(created.toJSON()),
      };
    } catch (error) {
      console.error('[MemberService] createMember error:', error.message);
      throw error;
    }
  };

  static updateMember = async (id, payload) => {
    try {
      const member = await Member.findByPk(id);
      if (!member) {
        return { code: 404, success: false, message: 'Không tìm thấy đoàn viên', data: null };
      }

      await Member.update(
        {
          code:      payload.code     !== undefined ? payload.code         : member.code,
          full_name: payload.fullName !== undefined ? payload.fullName     : member.full_name,
          // email, phone: cập nhật nếu được gửi
          email:        payload.email       !== undefined ? (payload.email       || null) : member.email,
          phone_number: payload.phoneNumber !== undefined ? (payload.phoneNumber || null) : member.phone_number,
          // gender: DB là BOOLEAN — chỉ gửi nếu đúng kiểu
          ...(payload.gender === true || payload.gender === false ? { gender: payload.gender } : {}),
          // date: dùng toDateOnly để tránh timezone shift (-1 ngày)
          date_of_birth: payload.dateOfBirth !== undefined
            ? toDateOnly(payload.dateOfBirth)
            : member.date_of_birth,
          join_date: payload.joinDate !== undefined
            ? toDateOnly(payload.joinDate)
            : member.join_date,
          position: payload.position !== undefined ? (payload.position || null) : member.position,
          // status: LUÔN convert string → integer
          status: payload.status !== undefined ? statusToInt(payload.status) : member.status,
          note:   payload.note   !== undefined ? (payload.note || null)      : member.note,
          modified_at: new Date(),
          modified_by: payload.modified_by || 1,
        },
        { where: { id } }
      );

      // Cập nhật chi đoàn nếu có branchId trong payload
      if (payload.branchId) {
        // Đổi chi đoàn: kết thúc bản ghi cũ, tạo bản ghi mới với vị trí Đoàn viên (mặc định)
        await MemberBranchHistory.update(
          { end_date: new Date(), modified_at: new Date() },
          { where: { member_id: id, end_date: null } }
        );
        await MemberBranchHistory.create({
          member_id:   id,
          branch_id:   payload.branchId,
          position:    '\u0110o\u00e0n vi\u00ean', // Khi chuyển chi đoàn, luôn reset về Đoàn viên
          start_date:  new Date(),
          created_at:  new Date(),
          modified_at: new Date(),
        });
      }
      // Ghi chú: Chức vụ (Bí thư/Phó Bí thư/Ủy viên) chỉ được bổ nhiệm qua API assignBranchRole

      const updated = await Member.findByPk(id);
      return {
        code: 200,
        success: true,
        message: 'Cập nhật đoàn viên thành công',
        data: formatMember(updated.toJSON()),
      };
    } catch (error) {
      console.error('[MemberService] updateMember error:', error.message);
      throw error;
    }
  };

  static updateMemberStatus = async (id, status) => {
    const member = await Member.findByPk(id);
    if (!member) {
      return { code: 404, success: false, message: "Không tìm thấy đoàn viên", data: null };
    }
    // status có thể là string ('active') hoặc số (1) → đều convert về int
    await Member.update(
      { status: statusToInt(status), modified_at: new Date() },
      { where: { id } }
    );
    return {
      code: 200,
      success: true,
      message: "Cập nhật trạng thái đoàn viên thành công",
      data: null,
    };
  };

  static deleteMember = async (id) => {
    const deleted = await Member.destroy({ where: { id } });
    if (!deleted) {
      return { code: 404, success: false, message: "Không tìm thấy đoàn viên để xóa", data: null };
    }
    return { code: 200, success: true, message: "Xóa đoàn viên thành công", data: { id } };
  };

  static deleteManyMembers = async (ids) => {
    if (!Array.isArray(ids) || !ids.length) {
      return { code: 400, success: false, message: "Danh sách ID không hợp lệ", data: null };
    }
    const deletedCount = await Member.destroy({ where: { id: { [Op.in]: ids } } });
    return {
      code: 200,
      success: true,
      message: `Xóa thành công ${deletedCount} đoàn viên`,
      data: { deletedIds: ids, deletedCount },
    };
  };

  static searchMembers = async (params) => {
    return MemberService.getListMembers(params);
  };

  static getMemberStatistics = async () => {
    try {
      const [totalMembers, activeMembers, inactiveMembers, graduatedMembers] = await Promise.all([
        Member.count(),
        Member.count({ where: { status: 1 } }),
        Member.count({ where: { status: 0 } }),
        Member.count({ where: { status: 2 } }),
      ]);

      // gender là BOOLEAN: true=Nam, false=Nữ, NULL=Không xác định
      const [maleCount, femaleCount] = await Promise.all([
        Member.count({ where: { gender: true  } }),
        Member.count({ where: { gender: false } }),
      ]);
      // "Khác" = NULL gender
      const otherCount = totalMembers - maleCount - femaleCount;

      return {
        code: 200,
        success: true,
        message: "Lấy thống kê đoàn viên thành công",
        data: {
          totalMembers,
          activeMembers,
          inactiveMembers,
          graduatedMembers,
          membersByBranch: [],
          membersByCohort: [],
          membersByGender: {
            male:   maleCount,
            female: femaleCount,
            other:  otherCount > 0 ? otherCount : 0,
          },
        },
      };
    } catch (error) {
      console.error('[MemberService] getMemberStatistics error:', error.message);
      throw error;
    }
  };

  static getMembersByBranch = async (branchId, { page = 1, limit = 10 }) => {
    const pageNum = toInt(page, 1);
    const limitNum = toInt(limit, 10);
    const offset = (pageNum - 1) * limitNum;

    const { count, rows } = await MemberBranchHistory.findAndCountAll({
      where: { branch_id: branchId, end_date: null },
      limit: limitNum,
      offset,
      include: [{ model: Member, as: "member" }],
      order: [["created_at", "DESC"]],
    });

    return {
      code: 200,
      success: true,
      message: "Lấy danh sách đoàn viên theo chi đoàn thành công",
      data: {
        list: rows.map((item) => formatMember(item.member.toJSON())),
        pagination: {
          currentPage: pageNum,
          totalPages: Math.ceil(count / limitNum),
          totalItems: count,
          itemsPerPage: limitNum,
        },
      },
    };
  };

  static getProfile = async (id) => {
    return MemberService.getMemberById(id);
  };

  static getMemberActivities = async ({ page = 1, limit = 10 }) => ({
    code: 200,
    success: true,
    message: "Lấy lịch sử hoạt động thành công",
    data: {
      list: [],
      pagination: {
        currentPage: toInt(page, 1),
        totalPages: 0,
        totalItems: 0,
        itemsPerPage: toInt(limit, 10),
      },
    },
  });
}

module.exports = MemberService;
