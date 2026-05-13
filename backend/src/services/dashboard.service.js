"use strict";

const fs = require("fs");
const path = require("path");
const { QueryTypes } = require("sequelize");
const db = require("../models");

class DashboardService {
  static async getOverview({ year = "2025", semester = "HK1" } = {}) {
    // 1) Stats cards
    const [memberCount, branchCount, activityCount] = await Promise.all([
      db.YouthUnionMember.count(),
      db.YouthUnionBranch.count(),
      db.Activity.count(),
    ]);

    // 2) Activity by month (12 tháng của năm)
    const activityDataRaw = await db.sequelize.query(
      `
      SELECT 
        TO_CHAR(DATE_TRUNC('month', a.start_date), 'MM') AS month,
        COUNT(*)::int AS count
      FROM activities a
      WHERE EXTRACT(YEAR FROM a.start_date) = :year::int
      GROUP BY DATE_TRUNC('month', a.start_date)
      ORDER BY DATE_TRUNC('month', a.start_date)
      `,
      {
        type: QueryTypes.SELECT,
        replacements: { year },
      }
    );

    const monthMap = new Map(activityDataRaw.map((i) => [String(i.month), Number(i.count)]));
    const activityData = Array.from({ length: 12 }, (_, idx) => {
      const m = String(idx + 1).padStart(2, "0");
      return { month: `T${idx + 1}`, count: monthMap.get(m) || 0 };
    });

    // 3) Score trend (fallback theo kỳ)
    const scoreData = [
      { semester: `${year}-HK1`, avg: 0 },
      { semester: `${year}-HK2`, avg: 0 },
    ];

    // 4) Member type
    const memberTypeRaw = await db.sequelize.query(
      `
      SELECT COALESCE(CAST(status AS TEXT), 'unknown') AS name, COUNT(*)::int AS value
      FROM youth_union_members
      GROUP BY status
      ORDER BY value DESC
      `,
      { type: QueryTypes.SELECT }
    );
    const typeData = memberTypeRaw.map((x) => ({ name: String(x.name), value: Number(x.value) }));

    // 5) Upcoming events
    let upcomingRaw = []; // đổi const -> let
    try {
      upcomingRaw = await db.sequelize.query(
        `
        SELECT 
          id,
          name AS title,
          start_date AS date,
          COALESCE(location, 'Chưa cập nhật địa điểm') AS location,
          CASE 
            WHEN status IN ('planned', 'pending') THEN 'pending'
            WHEN status IN ('ongoing', 'confirmed') THEN 'confirmed'
            ELSE 'cancelled'
          END AS status
        FROM activities
        WHERE start_date >= NOW()
        ORDER BY start_date ASC
        LIMIT 8
        `,
        { type: QueryTypes.SELECT }
      );
    } catch (e) {
      upcomingRaw = [];
    }

    // Đếm số đoàn viên đã đăng ký ít nhất 1 hoạt động
    console.log('[Dashboard] Bắt đầu query participation...');
    const participantsRaw = await db.sequelize.query(
      `SELECT COUNT(DISTINCT member_id)::int AS cnt
       FROM youth_union_member_activity_maps`,
      { type: QueryTypes.SELECT }
    );
    console.log('[Dashboard] participantsRaw:', JSON.stringify(participantsRaw));
    const participants = Number(participantsRaw?.[0]?.cnt ?? 0);
    const participation = memberCount > 0 ? Math.round((participants / memberCount) * 100) : 0;
    console.log(`[Dashboard] memberCount=${memberCount}, participants=${participants}, participation=${participation}%`);

    return {
      code: 200,
      success: true,
      message: "Lấy dữ liệu tổng quan thành công",
      data: {
        stats: {
          members: memberCount,
          branches: branchCount,
          activities: activityCount,
          participation,
        },
        activityData,
        scoreData,
        typeData,
        upcomingEvents: upcomingRaw,
        filters: { year, semester },
      },
    };
  }

  static async getReport({ year = "2025", semester = "HK1", type = "activity" } = {}) {
    const sql = `
      SELECT
        b.name AS branch,
        COUNT(DISTINCT CASE
          WHEN EXTRACT(YEAR FROM COALESCE(a.start_date, mam.registered_at)) = :year
           AND (
             (:semester = 'HK1' AND EXTRACT(MONTH FROM COALESCE(a.start_date, mam.registered_at)) BETWEEN 1 AND 6)
             OR
             (:semester = 'HK2' AND EXTRACT(MONTH FROM COALESCE(a.start_date, mam.registered_at)) BETWEEN 7 AND 12)
           )
          THEN a.id
        END)::int AS activities,

        COUNT(CASE
          WHEN EXTRACT(YEAR FROM COALESCE(a.start_date, mam.registered_at)) = :year
           AND (
             (:semester = 'HK1' AND EXTRACT(MONTH FROM COALESCE(a.start_date, mam.registered_at)) BETWEEN 1 AND 6)
             OR
             (:semester = 'HK2' AND EXTRACT(MONTH FROM COALESCE(a.start_date, mam.registered_at)) BETWEEN 7 AND 12)
           )
          THEN mam.member_id
        END)::int AS participants,

        COALESCE(ROUND(AVG(CASE
          WHEN EXTRACT(YEAR FROM COALESCE(a.start_date, mam.registered_at)) = :year
           AND (
             (:semester = 'HK1' AND EXTRACT(MONTH FROM COALESCE(a.start_date, mam.registered_at)) BETWEEN 1 AND 6)
             OR
             (:semester = 'HK2' AND EXTRACT(MONTH FROM COALESCE(a.start_date, mam.registered_at)) BETWEEN 7 AND 12)
           )
          THEN mr.point
        END)::numeric, 1), 0) AS "avgPoint"
      FROM youth_union_branches b
      LEFT JOIN youth_union_member_activity_map mam ON mam.branch_id = b.id
      LEFT JOIN activities a ON a.id = mam.activity_id
      LEFT JOIN member_reviews mr ON mr.member_id = mam.member_id
      GROUP BY b.id, b.name
      ORDER BY b.name
    `;

    const rows = await db.sequelize.query(sql, {
      replacements: { year: Number(year), semester: String(semester) },
      type: QueryTypes.SELECT,
    });

    const branchReport = rows.map((r) => ({
      branch: r.branch || "",
      activities: Number(r.activities || 0),
      participants: Number(r.participants || 0),
      avgPoint: Number(r.avgPoint || 0),
    }));

    const summary = {
      totalActivities: branchReport.reduce((s, x) => s + x.activities, 0),
      totalParticipants: branchReport.reduce((s, x) => s + x.participants, 0),
      avgPoint:
        branchReport.length > 0
          ? Number(
            (
              branchReport.reduce((s, x) => s + x.avgPoint, 0) / branchReport.length
            ).toFixed(1)
          )
          : 0,
    };

    return {
      code: 200,
      success: true,
      message: "Lấy dữ liệu báo cáo thành công",
      data: { branchReport, summary, filters: { year, semester, type } },
    };
  }

  static async exportReport({ format = "excel", year = "2025", semester = "HK1", type = "activity" } = {}) {
    const report = await this.getReport({ year, semester, type });
    const folder = path.join(process.cwd(), "uploads", "reports");
    if (!fs.existsSync(folder)) fs.mkdirSync(folder, { recursive: true });

    const ext = format === "pdf" ? "pdf" : "xlsx";
    const fileName = `report-${type}-${year}-${semester}-${Date.now()}.${ext}`;
    const filePath = path.join(folder, fileName);

    // Tạm ghi JSON để xác nhận luồng chạy (có thể thay bằng exceljs/pdfkit sau)
    fs.writeFileSync(filePath, JSON.stringify(report.data, null, 2), "utf8");

    return {
      code: 200,
      success: true,
      message: "Xuất báo cáo thành công",
      data: { url: `/uploads/reports/${fileName}` },
    };
  }

  static async getBranchStats({ year = "2025", semester = "HK1", branch } = {}) {
    const sql = `
SELECT
  b.name AS branch,
  COUNT(DISTINCT CASE
    WHEN EXTRACT(YEAR FROM COALESCE(a.start_date, mam.registered_at)) = :year
     AND (
       (:semester = 'HK1' AND EXTRACT(MONTH FROM COALESCE(a.start_date, mam.registered_at)) BETWEEN 1 AND 6)
       OR
       (:semester = 'HK2' AND EXTRACT(MONTH FROM COALESCE(a.start_date, mam.registered_at)) BETWEEN 7 AND 12)
     )
    THEN a.id
  END)::int AS activities,
  COUNT(CASE
    WHEN EXTRACT(YEAR FROM COALESCE(a.start_date, mam.registered_at)) = :year
     AND (
       (:semester = 'HK1' AND EXTRACT(MONTH FROM COALESCE(a.start_date, mam.registered_at)) BETWEEN 1 AND 6)
       OR
       (:semester = 'HK2' AND EXTRACT(MONTH FROM COALESCE(a.start_date, mam.registered_at)) BETWEEN 7 AND 12)
     )
    THEN mam.member_id
  END)::int AS participants,
  COALESCE(AVG(CASE
    WHEN EXTRACT(YEAR FROM COALESCE(a.start_date, mam.registered_at)) = :year
     AND (
       (:semester = 'HK1' AND EXTRACT(MONTH FROM COALESCE(a.start_date, mam.registered_at)) BETWEEN 1 AND 6)
       OR
       (:semester = 'HK2' AND EXTRACT(MONTH FROM COALESCE(a.start_date, mam.registered_at)) BETWEEN 7 AND 12)
     )
    THEN mr.point
  END), 0) AS "avgPoint"
FROM youth_union_branches b
LEFT JOIN youth_union_member_activity_map mam ON mam.branch_id = b.id
LEFT JOIN activities a ON a.id = mam.activity_id
LEFT JOIN member_reviews mr ON mr.member_id = mam.member_id
GROUP BY b.id, b.name
ORDER BY b.name
`;

    const rows = await db.sequelize.query(sql, {
      replacements: { year: Number(year), semester },
      type: QueryTypes.SELECT,
    });

    const data = rows.map((r) => {
      const participants = Number(r.participants || 0);
      const activities = Number(r.activities || 0);
      const participation = activities > 0 ? Number(((participants / activities) * 10).toFixed(1)) : 0;

      return {
        year: String(year),
        semester: String(semester),
        branch: r.branch,
        avgPoint: Number(r.avgPoint || 0),
        participation,
        activities,
      };
    });

    return {
      code: 200,
      success: true,
      message: "Lấy thống kê chi đoàn thành công",
      data,
    };
  }

  static async getTopMembers({ branch, limit = 10 } = {}) {
    const rows = await db.sequelize.query(
      `
      SELECT
        m.full_name AS name,
        b.name AS branch,
        COALESCE(COUNT(ar.id), 0)::int AS activities,
        COALESCE(
          ROUND(AVG(
            CASE
              WHEN ar.checking_attendence = 1 THEN 90
              WHEN ar.checking_attendence = 2 THEN 75
              WHEN ar.checking_attendence = 3 THEN 60
              ELSE 50
            END
          ), 0), 0
        )::int AS point
      FROM youth_union_members m
      LEFT JOIN youth_union_member_branch_history mbh ON mbh.member_id = m.id AND mbh.end_date IS NULL
      LEFT JOIN youth_union_branches b ON b.id = mbh.branch_id
      LEFT JOIN youth_union_member_activity_map ar ON ar.member_id = m.id
      ${branch ? 'WHERE b.name = :branch' : ''}
      GROUP BY m.id, m.full_name, b.name
      ORDER BY activities DESC, point DESC, m.full_name ASC
      LIMIT :limit
      `,
      {
        type: QueryTypes.SELECT,
        replacements: {
          branch: branch || null,
          limit: Number(limit) || 10,
        },
      }
    );

    return {
      code: 200,
      success: true,
      message: "Lấy top đoàn viên thành công",
      data: rows.map((r) => ({
        name: r.name || "Chưa có tên",
        branch: r.branch || "-",
        activities: Number(r.activities || 0),
        point: Number(r.point || 0),
      })),
    };
  }
}

module.exports = DashboardService;