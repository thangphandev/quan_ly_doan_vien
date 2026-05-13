"use strict";

const db = require("../src/models");

const BRANCH_CODES = ["CNTT1601", "CNTT1604", "CNTT1605", "CNTT1606", "CNTT1603", "CNTT1602"];
const POSITIONS = ["Bí thư", "Phó Bí thư", "Ủy viên"];

const MEMBERS = [
  { code: "BCH170001", fullName: "Nguyễn Minh An", email: "bch170001@dnu.edu.vn", phone: "0901000001" },
  { code: "BCH170002", fullName: "Trần Thu Bình", email: "bch170002@dnu.edu.vn", phone: "0901000002" },
  { code: "BCH170003", fullName: "Lê Văn Cường", email: "bch170003@dnu.edu.vn", phone: "0901000003" },
  { code: "BCH170004", fullName: "Phạm Hoài Dương", email: "bch170004@dnu.edu.vn", phone: "0901000004" },
  { code: "BCH170005", fullName: "Vũ Hải Em", email: "bch170005@dnu.edu.vn", phone: "0901000005" },
  { code: "BCH170006", fullName: "Bùi Ngọc Giang", email: "bch170006@dnu.edu.vn", phone: "0901000006" },
  { code: "BCH170007", fullName: "Đỗ Thị Hà", email: "bch170007@dnu.edu.vn", phone: "0901000007" },
  { code: "BCH170008", fullName: "Hoàng Quốc Huy", email: "bch170008@dnu.edu.vn", phone: "0901000008" },
  { code: "BCH170009", fullName: "Ngô Phương Khanh", email: "bch170009@dnu.edu.vn", phone: "0901000009" },
  { code: "BCH170010", fullName: "Phan Thanh Long", email: "bch170010@dnu.edu.vn", phone: "0901000010" },
  { code: "BCH170011", fullName: "Trịnh Bảo Minh", email: "bch170011@dnu.edu.vn", phone: "0901000011" },
  { code: "BCH170012", fullName: "Lý Hồng Ngọc", email: "bch170012@dnu.edu.vn", phone: "0901000012" },
  { code: "BCH170013", fullName: "Mai Gia Phúc", email: "bch170013@dnu.edu.vn", phone: "0901000013" },
  { code: "BCH170014", fullName: "Đặng Hải Quân", email: "bch170014@dnu.edu.vn", phone: "0901000014" },
  { code: "BCH170015", fullName: "Tạ Khánh Vy", email: "bch170015@dnu.edu.vn", phone: "0901000015" },
];

async function run() {
  const t = await db.sequelize.transaction();
  try {
    const branches = await db.YouthUnionBranch.findAll({
      where: { code: BRANCH_CODES },
      transaction: t,
    });
    if (!branches.length) {
      throw new Error("Không tìm thấy chi đoàn theo mã CNTT1601..CNTT1606");
    }

    const branchByCode = new Map(branches.map((b) => [b.code, b]));
    const usableBranches = BRANCH_CODES.map((c) => branchByCode.get(c)).filter(Boolean);

    for (let i = 0; i < MEMBERS.length; i += 1) {
      const payload = MEMBERS[i];
      const branch = usableBranches[i % usableBranches.length];
      const position = POSITIONS[i % POSITIONS.length];

      let member = await db.YouthUnionMember.findOne({
        where: { code: payload.code },
        transaction: t,
      });

      if (!member) {
        member = await db.YouthUnionMember.create(
          {
            code: payload.code,
            student_code: payload.code,
            user_name: payload.code.toLowerCase(),
            full_name: payload.fullName,
            email: payload.email,
            phone_number: payload.phone,
            status: 1,
            join_date: new Date(),
            created_at: new Date(),
            modified_at: new Date(),
          },
          { transaction: t }
        );
      }

      await db.YouthUnionMemberBranchHistory.update(
        {
          end_date: new Date(),
          modified_at: new Date(),
        },
        {
          where: {
            member_id: member.id,
            end_date: null,
          },
          transaction: t,
        }
      );

      await db.YouthUnionMemberBranchHistory.create(
        {
          member_id: member.id,
          branch_id: branch.id,
          position,
          status: "active",
          start_date: new Date(),
          end_date: null,
          created_at: new Date(),
          modified_at: new Date(),
        },
        { transaction: t }
      );
    }

    await t.commit();
    console.log("✅ Seed BCH 15 người thành công.");
    process.exit(0);
  } catch (error) {
    await t.rollback();
    console.error("❌ Seed BCH thất bại:", error.message);
    process.exit(1);
  }
}

run();

