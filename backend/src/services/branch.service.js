"use strict";

const db = require("../models");
const { Op } = require("sequelize");

const Branch = db.YouthUnionBranch;
const Cohort = db.Cohort;
const Member = db.YouthUnionMember;
const MemberBranchHistory = db.YouthUnionMemberBranchHistory;

const toInt = (value, fallback) => {
  const parsed = parseInt(value, 10);
  return Number.isNaN(parsed) ? fallback : parsed;
};

class BranchService {
  /**
   * Build a map { branchId -> { secretary: string, viceSecretary: string } }
   * using member_branch_history as the single source of truth.
   */
  static buildBranchRolesMap = async (branchIds) => {
    if (!branchIds || !branchIds.length) return {};
    
    // Tìm các người giữ chức vụ Bí thư, Phó Bí thư, Ủy viên trong các chi đoàn (chỉ lấy active)
    const histories = await MemberBranchHistory.findAll({
      where: {
        branch_id: { [Op.in]: branchIds },
        position: { [Op.in]: ["Bí thư", "Phó Bí thư", "Ủy viên", "Uỷ viên"] },
        end_date: null,
      },
      include: [{
        model: Member,
        as: "member",
        attributes: ["id", "full_name"],
      }],
    });

    const map = {};
    for (const h of histories) {
      const bId = h.branch_id;
      if (!map[bId]) map[bId] = { secretary: "", viceSecretary: "", secretaryId: null, viceSecretaryId: null, committeeMembers: [] };
      
      const memberName = h.member?.full_name || "";
      if (h.position === "Bí thư") {
        map[bId].secretary = memberName;
        map[bId].secretaryId = h.member?.id || null;
      } else if (h.position === "Phó Bí thư") {
        map[bId].viceSecretary = memberName;
        map[bId].viceSecretaryId = h.member?.id || null;
      } else if (h.position === "Ủy viên" || h.position === "Uỷ viên") {
        map[bId].committeeMembers.push({
          id: h.member?.id || null,
          name: memberName,
        });
      }
    }
    return map;
  };

  static getAllBranches = async () => {
    const rows = await Branch.findAll({ order: [["created_at", "DESC"]] });
    const branchIds = rows.map((r) => r.id);
    const branchRolesMap = await this.buildBranchRolesMap(branchIds);
    const memberCountMap = await this.buildMemberCountMap(branchIds);
    return {
      code: 200,
      success: true,
      message: "Lấy danh sách chi đoàn thành công",
      data: rows.map((r) => this.mapBranch(r.toJSON(), branchRolesMap, memberCountMap)),
    };
  };

  static normalizeStatusInput = (status) => {
    if (status === "active" || status === 1 || status === "1" || status === true) return 1;
    if (status === "inactive" || status === 0 || status === "0" || status === false) return 0;
    return 1;
  };

  static normalizeDateInput = (value) => {
    if (!value) return null;
    if (value instanceof Date) return value;
    // nhận cả dayjs/string, DB cột DATE nên giữ YYYY-MM-DD
    const s = String(value);
    return s.length >= 10 ? s.slice(0, 10) : s;
  };

  static mapBranch = (b, branchRolesMap = {}, memberCountMap = {}) => {
    const roles = branchRolesMap[b.id] || { secretary: "", viceSecretary: "", secretaryId: null, viceSecretaryId: null, committeeMembers: [] };
    return {
      id: b.id,
      cohortId: b.cohort_id ?? null,
      code: b.code,
      name: b.name,
      description: b.description || "",
      establishedDate: b.established_date || null,
      secretary: roles.secretary,
      viceSecretary: roles.viceSecretary,
      secretaryId: roles.secretaryId,
      viceSecretaryId: roles.viceSecretaryId,
      committeeMembers: roles.committeeMembers || [],
      status: Number(b.status) === 1 ? "active" : "inactive",
      memberCount: memberCountMap[b.id] ?? 0,
      createdAt: b.created_at,
      updatedAt: b.modified_at,
    };
  };

  /**
   * Build a map { branchId -> memberCount } for active members (end_date IS NULL)
   */
  static buildMemberCountMap = async (branchIds) => {
    if (!branchIds || !branchIds.length) return {};
    const rows = await MemberBranchHistory.findAll({
      attributes: ["branch_id", [db.sequelize.fn("COUNT", db.sequelize.col("id")), "count"]],
      where: { branch_id: { [Op.in]: branchIds }, end_date: null },
      group: ["branch_id"],
      raw: true,
    });
    const map = {};
    for (const r of rows) {
      map[r.branch_id] = Number(r.count);
    }
    return map;
  };

  static getListBranches = async ({ page = 1, limit = 10, search = "" }) => {
    const currentPage = toInt(page, 1);
    const itemPerPage = toInt(limit, 10);
    const offset = (currentPage - 1) * itemPerPage;

    const where = {};
    if (search) {
      where[Op.or] = [
        { code: { [Op.iLike]: `%${search}%` } },
        { name: { [Op.iLike]: `%${search}%` } },
      ];
    }

    const { count, rows } = await Branch.findAndCountAll({
      where,
      order: [["created_at", "DESC"]],
      limit: itemPerPage,
      offset,
    });

    const branchIds = rows.map((r) => r.id);
    const branchRolesMap = await this.buildBranchRolesMap(branchIds);
    const memberCountMap = await this.buildMemberCountMap(branchIds);

    return {
      code: 200,
      success: true,
      message: "Lấy danh sách chi đoàn thành công",
      data: {
        list: rows.map((r) => this.mapBranch(r.toJSON(), branchRolesMap, memberCountMap)),
        pagination: {
          currentPage,
          itemsPerPage: itemPerPage,
          totalItems: count,
          totalPages: Math.ceil(count / itemPerPage),
        },
      },
    };
  };

  static getSelectBranches = async () => {
    const rows = await Branch.findAll({
      attributes: ["id", "code", "name"],
      order: [["name", "ASC"]],
    });
    return {
      code: 200,
      success: true,
      message: "Lấy danh sách chi đoàn cho select thành công",
      data: rows,
    };
  };

  static getBranchById = async (id) => {
    const branch = await Branch.findByPk(id);
    if (!branch) {
      return { code: 404, success: false, message: "Không tìm thấy chi đoàn", data: null };
    }

    const branchRolesMap = await this.buildBranchRolesMap([branch.id]);
    const memberCountMap = await this.buildMemberCountMap([branch.id]);

    return {
      code: 200,
      success: true,
      message: "Lấy thông tin chi đoàn thành công",
      data: this.mapBranch(branch.toJSON(), branchRolesMap, memberCountMap),
    };
  };

  static createBranch = async (payload) => {
    let cohortId = payload.cohortId || payload.cohort_id;
    if (!cohortId) {
      const cohort = await Cohort.findOne({ order: [["id", "ASC"]] });
      if (!cohort) {
        return { code: 400, success: false, message: "Không có cohort để gán cho chi đoàn", data: null };
      }
      cohortId = cohort.id;
    }

    const created = await Branch.create({
      cohort_id: cohortId,
      code: payload.code,
      name: payload.name,
      description: payload.description ?? null,
      established_date: this.normalizeDateInput(payload.establishedDate || payload.established_date),
      status: this.normalizeStatusInput(payload.status),
      created_at: new Date(),
      modified_at: new Date(),
      created_by: payload.created_by || 1,
      modified_by: payload.created_by || 1,
    });

    return {
      code: 201,
      success: true,
      message: "Tạo chi đoàn thành công",
      data: this.mapBranch(created.toJSON()),
    };
  };

  static updateBranch = async (id, payload) => {
    const branch = await Branch.findByPk(id);
    if (!branch) {
      return { code: 404, success: false, message: "Không tìm thấy chi đoàn", data: null };
    }

    await Branch.update(
      {
        code: payload.code ?? branch.code,
        name: payload.name ?? branch.name,
        description: payload.description ?? branch.description,
        established_date:
          payload.establishedDate !== undefined || payload.established_date !== undefined
            ? this.normalizeDateInput(payload.establishedDate ?? payload.established_date)
            : branch.established_date,
        status:
          payload.status === undefined
            ? branch.status
            : this.normalizeStatusInput(payload.status),
        modified_at: new Date(),
        modified_by: payload.modified_by || 1,
      },
      { where: { id } }
    );

    const updated = await Branch.findByPk(id);
    return {
      code: 200,
      success: true,
      message: "Cập nhật chi đoàn thành công",
      data: this.mapBranch(updated.toJSON()),
    };
  };

  static deleteBranch = async (id) => {
    const deleted = await Branch.destroy({ where: { id } });
    if (!deleted) {
      return { code: 404, success: false, message: "Không tìm thấy chi đoàn để xóa", data: null };
    }
    return { code: 200, success: true, message: "Xóa chi đoàn thành công", data: { id } };
  };

  static deleteManyBranches = async (ids) => {
    if (!Array.isArray(ids) || !ids.length) {
      return { code: 400, success: false, message: "Danh sách ID không hợp lệ", data: null };
    }
    const deletedCount = await Branch.destroy({ where: { id: { [Op.in]: ids } } });
    return {
      code: 200,
      success: true,
      message: `Xóa thành công ${deletedCount} chi đoàn`,
      data: { deletedIds: ids, deletedCount },
    };
  };

  static getBranchStatistics = async () => {
    const [totalBranches, totalMembers, membersByBranch] = await Promise.all([
      Branch.count(),
      MemberBranchHistory.count({ where: { end_date: null } }),
      MemberBranchHistory.findAll({
        attributes: ["branch_id", [db.sequelize.fn("COUNT", db.sequelize.col("youth_union_member_branch_history.id")), "memberCount"]],
        where: { end_date: null },
        group: ["branch_id"],
        raw: true,
      }),
    ]);

    return {
      code: 200,
      success: true,
      message: "Lấy thống kê chi đoàn thành công",
      data: {
        totalBranches,
        activeBranches: totalBranches,
        inactiveBranches: 0,
        totalMembers,
        membersByBranch: membersByBranch.map((r) => ({
          branchId: r.branch_id,
          memberCount: Number(r.memberCount),
        })),
      },
    };
  };

  /**
   * Thêm đoàn viên vào chi đoàn (tạo bản ghi trong member_branch_history)
   */
  static addMemberToBranch = async (branchId, memberId, payload = {}) => {
    // Kiểm tra chi đoàn tồn tại
    const branch = await Branch.findByPk(branchId);
    if (!branch) {
      return { code: 404, success: false, message: "Không tìm thấy chi đoàn", data: null };
    }
    // Kiểm tra thành viên tồn tại
    const member = await Member.findByPk(memberId);
    if (!member) {
      return { code: 404, success: false, message: "Không tìm thấy đoàn viên", data: null };
    }
    // Kiểm tra thành viên đã thuộc chi đoàn này chưa (đang active)
    const existing = await MemberBranchHistory.findOne({
      where: { branch_id: branchId, member_id: memberId, end_date: null },
    });
    if (existing) {
      return { code: 400, success: false, message: "Đoàn viên đã thuộc chi đoàn này rồi", data: null };
    }
    const record = await MemberBranchHistory.create({
      branch_id: Number(branchId),
      member_id: Number(memberId),
      position: payload.position || "Đoàn viên",
      start_date: payload.startDate || new Date(),
      status: "1",
    });
    return {
      code: 201,
      success: true,
      message: "Thêm đoàn viên vào chi đoàn thành công",
      data: record,
    };
  };

  /**
   * Xóa đoàn viên khỏi chi đoàn (set end_date = now)
   */
  static removeMemberFromBranch = async (branchId, memberId) => {
    const record = await MemberBranchHistory.findOne({
      where: { branch_id: branchId, member_id: memberId, end_date: null },
    });
    if (!record) {
      return { code: 404, success: false, message: "Không tìm thấy thành viên trong chi đoàn", data: null };
    }
    await record.update({ end_date: new Date(), status: "0" });
    return {
      code: 200,
      success: true,
      message: "Đã xóa đoàn viên khỏi chi đoàn",
      data: null,
    };
  };

  static getMembersByBranch = async (branchId, { page = 1, limit = 10 }) => {
    const pageNum = toInt(page, 1);
    const limitNum = toInt(limit, 10);
    const offset = (pageNum - 1) * limitNum;

    const { count, rows } = await MemberBranchHistory.findAndCountAll({
      where: { branch_id: branchId, end_date: null },
      include: [{ model: db.YouthUnionMember, as: "member" }],
      order: [
        // Sắp xếp theo thứ tự chức vụ rồi theo tên
        [db.sequelize.literal(`CASE "youth_union_member_branch_history"."position"
          WHEN 'Bí thư'     THEN 1
          WHEN 'Phó Bí thư' THEN 2
          WHEN 'Ủy viên'    THEN 3
          WHEN 'Uỷ viên'    THEN 3
          ELSE 4 END`), "ASC"],
        ["created_at", "DESC"],
      ],
      limit: limitNum,
      offset,
    });

    return {
      code: 200,
      success: true,
      message: "Lấy danh sách đoàn viên theo chi đoàn thành công",
      data: {
        list: rows.map((item) => ({
          ...(item.member?.toJSON ? item.member.toJSON() : item.member),
          historyId: item.id,
          position: item.position || 'Đoàn viên',
          startDate: item.start_date,
        })),
        pagination: {
          currentPage: pageNum,
          totalPages: Math.ceil(count / limitNum),
          totalItems: count,
          itemsPerPage: limitNum,
        },
      },
    };
  };

  /**
   * Bổ nhiệm chức vụ trong chi đoàn:
   * - role: 'Bí thư' | 'Phó Bí thư' | 'Ủy viên' | 'Đoàn viên'
   * - Mỗi đoàn viên chỉ đảm nhận 1 chức vụ trong chi đoàn.
   * - Bí thư, Phó Bí thư: chỉ 1 người/chi đoàn → người đang giữ bị hạ xuống Đoàn viên.
   * - Ủy viên: có thể nhiều người, không hạ người cũ.
   */
  static assignBranchRole = async (branchId, memberId, role) => {
    const VALID_ROLES = ['Bí thư', 'Phó Bí thư', 'Ủy viên', 'Uỷ viên', 'Đoàn viên'];
    if (!VALID_ROLES.includes(role)) {
      return { code: 400, success: false, message: `Chức vụ không hợp lệ. Chỉ chấp nhận: ${VALID_ROLES.join(', ')}`, data: null };
    }

    // Kiểm tra thành viên đã thuộc chi đoàn này chưa
    const targetRecord = await MemberBranchHistory.findOne({
      where: { branch_id: branchId, member_id: memberId, end_date: null },
    });
    if (!targetRecord) {
      return { code: 404, success: false, message: 'Đoàn viên không thuộc chi đoàn này', data: null };
    }

    // Nếu đã giữ chức vụ này rồi, bỏ qua
    const normalizedRole = role === 'Uỷ viên' ? 'Ủy viên' : role;
    const currentPosition = targetRecord.position === 'Uỷ viên' ? 'Ủy viên' : targetRecord.position;
    if (currentPosition === normalizedRole) {
      return {
        code: 200,
        success: true,
        message: `Đoàn viên đã giữ chức vụ ${role}`,
        data: { memberId, branchId, role },
      };
    }

    // Nếu đây là Bí thư hoặc Phó Bí thư (chỉ 1 người/chi đoàn), hạ người đang giữ xuống Đoàn viên trước
    if (role === 'Bí thư' || role === 'Phó Bí thư') {
      const currentHolder = await MemberBranchHistory.findOne({
        where: {
          branch_id: branchId,
          position: role,
          end_date: null,
        },
      });
      if (currentHolder && currentHolder.member_id !== Number(memberId)) {
        await currentHolder.update({ position: 'Đoàn viên', modified_at: new Date() });
      }
    }

    // Gán chức vụ mới cho thành viên (thay thế chức vụ cũ)
    await targetRecord.update({ position: normalizedRole, modified_at: new Date() });

    return {
      code: 200,
      success: true,
      message: `Bổ nhiệm ${role} thành công`,
      data: { memberId, branchId, role },
    };
  };
}

module.exports = BranchService;
