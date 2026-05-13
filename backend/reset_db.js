const sequelize = require("./src/models/index.js").sequelize;

const query = `
SET session_replication_role = 'replica';

TRUNCATE TABLE 
    activities, 
    audit_logs, 
    cohorts, 
    content_introducts, 
    file_uploads, 
    keys, 
    member_reviews, 
    member_roles, 
    member_tokens, 
    permissions, 
    role_permissions, 
    roles, 
    slider_banners, 
    youth_union_branches, 
    youth_union_member_activity_map, 
    youth_union_member_branch_history, 
    youth_union_members 
RESTART IDENTITY CASCADE;

SET session_replication_role = 'origin';

-- COHORTS
INSERT INTO cohorts (id, code, name, start_year, end_year) VALUES
(1, 'CNTT1601', 'Lớp CNTT1601', 2016, 2020),
(2, 'CNTT1602', 'Lớp CNTT1602', 2016, 2020),
(3, 'CNTT1603', 'Lớp CNTT1603', 2016, 2020),
(4, 'CNTT1604', 'Lớp CNTT1604', 2016, 2020),
(5, 'CNTT1605', 'Lớp CNTT1605', 2016, 2020),
(6, 'CNTT1606', 'Lớp CNTT1606', 2016, 2020);

-- BRANCHES
INSERT INTO youth_union_branches (id, cohort_id, code, name, description, status) VALUES
(1, 1, 'CD_CNTT1601', 'Chi đoàn CNTT1601', 'Chi đoàn lớp CNTT1601', 'active'),
(2, 2, 'CD_CNTT1602', 'Chi đoàn CNTT1602', 'Chi đoàn lớp CNTT1602', 'active'),
(3, 3, 'CD_CNTT1603', 'Chi đoàn CNTT1603', 'Chi đoàn lớp CNTT1603', 'active'),
(4, 4, 'CD_CNTT1604', 'Chi đoàn CNTT1604', 'Chi đoàn lớp CNTT1604', 'active'),
(5, 5, 'CD_CNTT1605', 'Chi đoàn CNTT1605', 'Chi đoàn lớp CNTT1605', 'active'),
(6, 6, 'CD_CNTT1606', 'Chi đoàn CNTT1606', 'Chi đoàn lớp CNTT1606', 'active');

-- MEMBERS
INSERT INTO youth_union_members (id, code, student_code, full_name, user_name, email, password_hash, status, is_email_confirmed, phone_number, date_of_birth, join_date, gender) VALUES
(1, 'DV001', '1671020001', 'Nguyễn Văn Một', 'admin', 'admin@dnu.edu.vn', '$2a$12$UT.o7yhuxc/TMbQ/s58jjuP5WpyrdKx6b0Qasumc/YktqLpyX/Vda', 1, true, '0987654321', '2000-01-01', '2016-09-01', true),
(2, 'DV002', '1671020002', 'Trần Thị Hai', '1671020002', '1671020002@dnu.edu.vn', '$2a$12$UT.o7yhuxc/TMbQ/s58jjuP5WpyrdKx6b0Qasumc/YktqLpyX/Vda', 1, true, '0987654322', '2000-02-02', '2016-09-01', false),
(3, 'DV003', '1671020003', 'Lê Văn Ba', '1671020003', '1671020003@dnu.edu.vn', '$2a$12$UT.o7yhuxc/TMbQ/s58jjuP5WpyrdKx6b0Qasumc/YktqLpyX/Vda', 1, true, '0987654323', '2000-03-03', '2016-09-01', true),
(4, 'DV004', '1671020004', 'Phạm Thị Bốn', '1671020004', '1671020004@dnu.edu.vn', '$2a$12$UT.o7yhuxc/TMbQ/s58jjuP5WpyrdKx6b0Qasumc/YktqLpyX/Vda', 1, true, '0987654324', '2000-04-04', '2016-09-01', false),
(5, 'DV005', '1671020005', 'Hoàng Văn Năm', '1671020005', '1671020005@dnu.edu.vn', '$2a$12$UT.o7yhuxc/TMbQ/s58jjuP5WpyrdKx6b0Qasumc/YktqLpyX/Vda', 1, true, '0987654325', '2000-05-05', '2016-09-01', true);

-- UPDATE BRANCH SECRETARIES
UPDATE youth_union_branches SET secretary = '1', vice_secretary = '2' WHERE id = 1;
UPDATE youth_union_branches SET secretary = '3', vice_secretary = '4' WHERE id = 2;
UPDATE youth_union_branches SET secretary = '5' WHERE id = 3;

-- MEMBER BRANCH HISTORY
INSERT INTO youth_union_member_branch_history (id, member_id, branch_id, start_date, status) VALUES
(1, 1, 1, '2016-09-01', '1'),
(2, 2, 1, '2016-09-01', '1'),
(3, 3, 2, '2016-09-01', '1'),
(4, 4, 2, '2016-09-01', '1'),
(5, 5, 3, '2016-09-01', '1');

-- ROLES
INSERT INTO roles (id, name, description) VALUES
(1, 'Admin', 'Quản trị viên hệ thống'),
(2, 'Bí thư', 'Bí thư chi đoàn'),
(3, 'Phó Bí thư', 'Phó bí thư chi đoàn'),
(4, 'Ủy viên', 'Ủy viên chi đoàn'),
(5, 'Đoàn viên', 'Đoàn viên bình thường');

-- MEMBER ROLES
INSERT INTO member_roles (id, member_id, role_id) VALUES
(1, 1, 1),
(2, 1, 2),
(3, 2, 3),
(4, 3, 2),
(5, 4, 3),
(6, 5, 2);

-- ACTIVITIES
INSERT INTO activities (id, code, name, description, start_date, end_date, location, activity_type, max_participants, status) VALUES
(1, 'ACT01', 'Mùa hè xanh 2026', 'Mô tả hoạt động 1', '2026-06-01', '2026-06-02', 'Hội trường A', 'tinh-nguyen', 100, 'planned'),
(2, 'ACT02', 'Nghiên cứu khoa học 2026', 'Mô tả hoạt động 2', '2026-06-03', '2026-06-04', 'Hội trường B', 'hoc-tap', 50, 'planned'),
(3, 'ACT03', 'Hội thao sinh viên', 'Mô tả hoạt động 3', '2026-06-05', '2026-06-06', 'Sân vận động', 'the-thao', 200, 'planned'),
(4, 'ACT04', 'Văn nghệ chào tân', 'Mô tả hoạt động 4', '2026-06-07', '2026-06-08', 'Thư viện', 'van-hoa', 30, 'planned'),
(5, 'ACT05', 'Thi đua học tập', 'Mô tả hoạt động 5', '2026-06-09', '2026-06-10', 'Phòng máy', 'thi-dua', 40, 'planned');

-- MEMBER ACTIVITY MAP
INSERT INTO youth_union_member_activity_map (id, member_id, activity_id, branch_id, approval_status, registered_at) VALUES
(1, 1, 1, 1, 1, CURRENT_TIMESTAMP),
(2, 2, 1, 1, 1, CURRENT_TIMESTAMP),
(3, 3, 2, 2, 1, CURRENT_TIMESTAMP),
(4, 4, 2, 2, 1, CURRENT_TIMESTAMP),
(5, 5, 3, 3, 1, CURRENT_TIMESTAMP);

-- REVIEWS
INSERT INTO member_reviews (id, member_id, review_period, point, classification, notes) VALUES
(1, 1, 'HK1_2025', 90, 'XuatSac', 'Rất tốt'),
(2, 2, 'HK1_2025', 85, 'Tot', 'Tốt'),
(3, 3, 'HK1_2025', 88, 'XuatSac', 'Rất tốt'),
(4, 4, 'HK1_2025', 80, 'Tot', 'Tốt'),
(5, 5, 'HK1_2025', 92, 'XuatSac', 'Rất tốt');

-- CONTENT INTRODUCTS
INSERT INTO content_introducts (id, title, content, is_active) VALUES
(1, 'Giới thiệu 1', 'Nội dung 1', true),
(2, 'Giới thiệu 2', 'Nội dung 2', true),
(3, 'Giới thiệu 3', 'Nội dung 3', true),
(4, 'Giới thiệu 4', 'Nội dung 4', true),
(5, 'Giới thiệu 5', 'Nội dung 5', true);

-- SLIDERS
INSERT INTO slider_banners (id, title, image_url, is_active) VALUES
(1, 'Banner 1', 'https://via.placeholder.com/800x400', true),
(2, 'Banner 2', 'https://via.placeholder.com/800x400', true),
(3, 'Banner 3', 'https://via.placeholder.com/800x400', true),
(4, 'Banner 4', 'https://via.placeholder.com/800x400', true),
(5, 'Banner 5', 'https://via.placeholder.com/800x400', true);

-- RESET SEQUENCES
SELECT setval('cohorts_id_seq', (SELECT MAX(id) FROM cohorts));
SELECT setval('youth_union_branches_id_seq', (SELECT MAX(id) FROM youth_union_branches));
SELECT setval('youth_union_members_id_seq', (SELECT MAX(id) FROM youth_union_members));
SELECT setval('roles_id_seq', (SELECT MAX(id) FROM roles));
SELECT setval('member_roles_id_seq', (SELECT MAX(id) FROM member_roles));
SELECT setval('activities_id_seq', (SELECT MAX(id) FROM activities));
SELECT setval('youth_union_member_activity_map_id_seq', (SELECT MAX(id) FROM youth_union_member_activity_map));
SELECT setval('youth_union_member_branch_history_id_seq', (SELECT MAX(id) FROM youth_union_member_branch_history));
SELECT setval('member_reviews_id_seq', (SELECT MAX(id) FROM member_reviews));
SELECT setval('content_introducts_id_seq', (SELECT MAX(id) FROM content_introducts));
SELECT setval('slider_banners_id_seq', (SELECT MAX(id) FROM slider_banners));

`;

sequelize.query(query).then(() => {
  console.log("Database reset and seeded successfully!");
  process.exit(0);
}).catch(e => {
  console.error("Failed to seed database:", e);
  process.exit(1);
});
