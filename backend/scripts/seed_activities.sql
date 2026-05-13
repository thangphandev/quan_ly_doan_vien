-- ============================================================
-- BƯỚC 1: MIGRATION - Thêm cột còn thiếu vào bảng activities
-- Chạy file này trước trong DataGrip
-- ============================================================

ALTER TABLE public.activities
  ADD COLUMN IF NOT EXISTS activity_type        VARCHAR(50)  DEFAULT NULL,
  ADD COLUMN IF NOT EXISTS organizer            VARCHAR(255) DEFAULT NULL,
  ADD COLUMN IF NOT EXISTS max_participants     INTEGER      DEFAULT NULL,
  ADD COLUMN IF NOT EXISTS current_participants INTEGER      DEFAULT 0,
  ADD COLUMN IF NOT EXISTS status               VARCHAR(20)  DEFAULT 'planned',
  ADD COLUMN IF NOT EXISTS images               JSONB        DEFAULT NULL,
  ADD COLUMN IF NOT EXISTS documents            JSONB        DEFAULT NULL;

-- Đặt status mặc định cho các dòng cũ
UPDATE public.activities SET status = 'planned' WHERE status IS NULL;

-- Xem cấu trúc bảng activities sau migration
SELECT column_name, data_type, column_default, is_nullable
FROM information_schema.columns
WHERE table_schema = 'public' AND table_name = 'activities'
ORDER BY ordinal_position;

-- ============================================================
-- BƯỚC 2: SEED DATA - Hoạt động Đoàn viên
-- ============================================================

-- Tên bảng chính xác: activities
INSERT INTO public.activities
  (id, code, name, description, start_date, end_date, location,
   created_at, created_by, modified_at, modified_by,
   activity_type, organizer, max_participants, current_participants,
   status, is_required)
VALUES
  -- Hoạt động tháng 9/2024
  (1, 'ACT001', 'Lễ khai giảng năm học 2024-2025',
   'Lễ khai giảng chào đón tân sinh viên năm học 2024-2025 tại hội trường lớn.',
   '2024-09-05 07:30:00', '2024-09-05 11:00:00', 'Hội trường A – Tầng 1',
   NOW(), 1, NOW(), 1,
   'van-hoa', 'Ban Giám hiệu & Đoàn trường', 500, 480, 'completed', true),

  (2, 'ACT002', 'Hội thảo Kỹ năng mềm dành cho sinh viên CNTT',
   'Chương trình hội thảo về kỹ năng thuyết trình, làm việc nhóm và quản lý thời gian.',
   '2024-09-20 13:30:00', '2024-09-20 17:00:00', 'Phòng hội thảo – Tầng 3 Center Building',
   NOW(), 1, NOW(), 1,
   'hoc-tap', 'Liên chi Đoàn CNTT', 150, 132, 'completed', true),

  -- Hoạt động tháng 10/2024
  (3, 'ACT003', 'Ngày hội Hiến máu nhân đạo đợt 1/2024',
   'Tham gia hiến máu tình nguyện vì cộng đồng. Mỗi đơn vị máu có thể cứu 3 sinh mạng.',
   '2024-10-10 07:00:00', '2024-10-10 16:00:00', 'Sân trước Nhà A',
   NOW(), 1, NOW(), 1,
   'tinh-nguyen', 'Hội Chữ thập đỏ & Đoàn trường', 200, 175, 'completed', false),

  (4, 'ACT004', 'Hội thao Sinh viên CNTT – Mùa thu 2024',
   'Giải thể thao nội bộ gồm: bóng đá, cầu lông, bóng bàn dành cho sinh viên khoa CNTT.',
   '2024-10-18 06:30:00', '2024-10-20 18:00:00', 'Sân thể thao – Cơ sở 2',
   NOW(), 1, NOW(), 1,
   'the-thao', 'Liên chi Đoàn CNTT', 300, 285, 'completed', false),

  -- Hoạt động tháng 11/2024
  (5, 'ACT005', 'Đêm hội văn nghệ chào mừng 20/11',
   'Chương trình văn nghệ tri ân thầy cô giáo nhân ngày Nhà giáo Việt Nam 20/11.',
   '2024-11-19 18:00:00', '2024-11-19 21:30:00', 'Hội trường lớn – Tầng 1',
   NOW(), 1, NOW(), 1,
   'van-hoa', 'Liên chi Hội CNTT', 400, 390, 'completed', true),

  (6, 'ACT006', 'Tình nguyện dọn vệ sinh môi trường campus',
   'Hoạt động ra quân dọn vệ sinh và trồng cây xanh xung quanh khuôn viên trường.',
   '2024-11-25 06:00:00', '2024-11-25 11:00:00', 'Khuôn viên Cơ sở 2',
   NOW(), 1, NOW(), 1,
   'tinh-nguyen', 'Liên chi Đoàn CNTT', 100, 88, 'completed', false),

  -- Hoạt động tháng 12/2024
  (7, 'ACT007', 'Hội thảo định hướng nghề nghiệp CNTT 2025',
   'Tọa đàm với các doanh nghiệp công nghệ hàng đầu về xu hướng tuyển dụng ngành CNTT.',
   '2024-12-05 08:00:00', '2024-12-05 16:30:00', 'Phòng hội thảo – Tầng 3',
   NOW(), 1, NOW(), 1,
   'hoc-tap', 'Liên chi Đoàn CNTT & Phòng Quan hệ DN', 200, 188, 'completed', true),

  (8, 'ACT008', 'Tất niên Chi đoàn 2024',
   'Buổi gặp mặt cuối năm của các chi đoàn Khoa CNTT.',
   '2024-12-28 17:00:00', '2024-12-28 21:00:00', 'Nhà ăn sinh viên – Tầng 2',
   NOW(), 1, NOW(), 1,
   'van-hoa', 'Liên chi Đoàn CNTT', 250, 230, 'completed', false),

  -- Hoạt động tháng 3/2025
  (9, 'ACT009', 'Tháng Thanh niên 2025 – Ngày hội tình nguyện',
   'Các hoạt động tình nguyện chào mừng Tháng Thanh niên: hỗ trợ người dân khu vực lân cận.',
   '2025-03-15 07:00:00', '2025-03-15 17:00:00', 'Xã Hòa Phú – Huyện Hòa Vang',
   NOW(), 1, NOW(), 1,
   'tinh-nguyen', 'Đoàn trường', 120, 98, 'completed', true),

  (10, 'ACT010', 'Cuộc thi lập trình ACM/ICPC 2025 – Vòng Sơ loại',
   'Cuộc thi lập trình giải thuật cấp khoa, vòng sơ loại chọn đội thi cấp trường.',
   '2025-03-22 08:00:00', '2025-03-22 12:00:00', 'Phòng máy tính – B201',
   NOW(), 1, NOW(), 1,
   'hoc-tap', 'CLB CNTT & Liên chi Đoàn', 60, 54, 'completed', false),

  -- Hoạt động tháng 4/2025
  (11, 'ACT011', 'Hiến máu nhân đạo đợt 2/2025',
   'Chiến dịch hiến máu đợt 2 năm 2025, hướng tới mục tiêu 200 đơn vị máu.',
   '2025-04-12 07:00:00', '2025-04-12 16:00:00', 'Sân trước Nhà A',
   NOW(), 1, NOW(), 1,
   'tinh-nguyen', 'Hội Chữ thập đỏ & Đoàn trường', 200, 160, 'completed', false),

  -- Hoạt động sắp tới (upcoming)
  (12, 'ACT012', 'Hội thảo AI & Machine Learning cho sinh viên',
   'Chương trình giới thiệu về AI, Machine Learning và cơ hội nghề nghiệp trong lĩnh vực này.',
   '2026-06-10 08:00:00', '2026-06-10 16:00:00', 'Hội trường A',
   NOW(), 1, NOW(), 1,
   'hoc-tap', 'CLB AI CNTT & Liên chi Đoàn', 150, 0, 'planned', true),

  (13, 'ACT013', 'Giao lưu văn nghệ liên chi đoàn hè 2026',
   'Đêm văn nghệ giao lưu giữa các chi đoàn trong khoa.',
   '2026-07-05 18:00:00', '2026-07-05 22:00:00', 'Hội trường lớn',
   NOW(), 1, NOW(), 1,
   'van-hoa', 'Liên chi Đoàn CNTT', 300, 0, 'planned', false)
ON CONFLICT (id) DO NOTHING;

-- Cập nhật sequence
SELECT setval('public.activities_id_seq', (SELECT MAX(id) FROM public.activities), true);

-- ============================================================
-- BƯỚC 3: Đăng ký tham gia hoạt động
-- QUAN TRỌNG: Tên bảng là "youth_union_member_activity_maps" (có "s")
-- Chỉ dùng các cột có trong model: id, member_id, activity_id, code,
--   check_in, check_out, checking_attendence,
--   created_at, created_by, modified_at, modified_by
-- ============================================================

INSERT INTO public.youth_union_member_activity_maps
  (id, activity_id, member_id, code, checking_attendence,
   check_in, check_out, created_at, created_by, modified_at, modified_by)
VALUES
  -- Thành viên id=1 (kiểm tra id thực trong DB của bạn)
  (1,  1,  1, 'REG-001-01', 2, '2024-09-05 07:30:00', '2024-09-05 11:00:00', NOW(), 1, NOW(), 1),
  (2,  2,  1, 'REG-002-01', 2, '2024-09-20 13:30:00', '2024-09-20 17:00:00', NOW(), 1, NOW(), 1),
  (3,  3,  1, 'REG-003-01', 2, '2024-10-10 07:30:00', '2024-10-10 11:00:00', NOW(), 1, NOW(), 1),
  (4,  5,  1, 'REG-005-01', 2, '2024-11-19 18:00:00', '2024-11-19 21:30:00', NOW(), 1, NOW(), 1),
  (5,  7,  1, 'REG-007-01', 2, '2024-12-05 08:00:00', '2024-12-05 16:30:00', NOW(), 1, NOW(), 1),
  (6,  9,  1, 'REG-009-01', 2, '2025-03-15 07:30:00', '2025-03-15 17:00:00', NOW(), 1, NOW(), 1),
  (7,  11, 1, 'REG-011-01', 0, NULL,                  NULL,                  NOW(), 1, NOW(), 1),

  -- Thành viên id=2
  (8,  1,  2, 'REG-001-02', 2, '2024-09-05 07:45:00', '2024-09-05 11:00:00', NOW(), 1, NOW(), 1),
  (9,  3,  2, 'REG-003-02', 1, '2024-10-10 08:00:00', NULL,                  NOW(), 1, NOW(), 1),
  (10, 4,  2, 'REG-004-02', 2, '2024-10-18 07:00:00', '2024-10-20 18:00:00', NOW(), 1, NOW(), 1),
  (11, 6,  2, 'REG-006-02', 2, '2024-11-25 06:30:00', '2024-11-25 11:00:00', NOW(), 1, NOW(), 1),
  (12, 8,  2, 'REG-008-02', 0, NULL,                  NULL,                  NOW(), 1, NOW(), 1),
  (13, 9,  2, 'REG-009-02', 2, '2025-03-15 07:00:00', '2025-03-15 17:00:00', NOW(), 1, NOW(), 1),

  -- Thành viên id=3
  (14, 2,  3, 'REG-002-03', 2, '2024-09-20 14:00:00', '2024-09-20 17:00:00', NOW(), 1, NOW(), 1),
  (15, 5,  3, 'REG-005-03', 2, '2024-11-19 18:00:00', '2024-11-19 21:30:00', NOW(), 1, NOW(), 1),
  (16, 10, 3, 'REG-010-03', 2, '2025-03-22 08:00:00', '2025-03-22 12:00:00', NOW(), 1, NOW(), 1)
ON CONFLICT (id) DO NOTHING;

-- BCH members: chỉ insert nếu đã có trong DB (đã chạy seed_executive_board.sql)
INSERT INTO public.youth_union_member_activity_maps
  (id, activity_id, member_id, code, checking_attendence,
   check_in, check_out, created_at, created_by, modified_at, modified_by)
SELECT v.id, v.activity_id, v.member_id, v.code, v.checking_attendence,
       v.check_in, v.check_out, NOW(), 1, NOW(), 1
FROM (VALUES
  (17,  1, 101, 'REG-001-101', 2, TIMESTAMP '2024-09-05 07:30:00', TIMESTAMP '2024-09-05 11:00:00'),
  (18,  2, 101, 'REG-002-101', 2, TIMESTAMP '2024-09-20 13:30:00', TIMESTAMP '2024-09-20 17:00:00'),
  (19,  5, 101, 'REG-005-101', 2, TIMESTAMP '2024-11-19 18:00:00', TIMESTAMP '2024-11-19 21:30:00'),
  (20,  7, 101, 'REG-007-101', 2, TIMESTAMP '2024-12-05 08:00:00', TIMESTAMP '2024-12-05 16:30:00'),
  (21,  9, 101, 'REG-009-101', 2, TIMESTAMP '2025-03-15 07:00:00', TIMESTAMP '2025-03-15 17:00:00'),
  (22, 11, 101, 'REG-011-101', 2, TIMESTAMP '2025-04-12 07:30:00', TIMESTAMP '2025-04-12 16:00:00'),
  (23,  1, 102, 'REG-001-102', 2, TIMESTAMP '2024-09-05 07:45:00', TIMESTAMP '2024-09-05 11:00:00'),
  (24,  3, 102, 'REG-003-102', 2, TIMESTAMP '2024-10-10 07:00:00', TIMESTAMP '2024-10-10 16:00:00'),
  (25,  4, 102, 'REG-004-102', 2, TIMESTAMP '2024-10-18 06:30:00', TIMESTAMP '2024-10-20 18:00:00'),
  (26,  7, 102, 'REG-007-102', 2, TIMESTAMP '2024-12-05 08:00:00', TIMESTAMP '2024-12-05 16:30:00'),
  (27,  9, 102, 'REG-009-102', 0, NULL,                            NULL),
  (28,  1, 108, 'REG-001-108', 2, TIMESTAMP '2024-09-05 07:30:00', TIMESTAMP '2024-09-05 11:00:00'),
  (29,  2, 108, 'REG-002-108', 2, TIMESTAMP '2024-09-20 13:30:00', TIMESTAMP '2024-09-20 17:00:00'),
  (30,  5, 108, 'REG-005-108', 2, TIMESTAMP '2024-11-19 18:00:00', TIMESTAMP '2024-11-19 21:30:00'),
  (31,  9, 108, 'REG-009-108', 2, TIMESTAMP '2025-03-15 07:00:00', TIMESTAMP '2025-03-15 17:00:00'),
  (32, 10, 108, 'REG-010-108', 2, TIMESTAMP '2025-03-22 08:00:00', TIMESTAMP '2025-03-22 12:00:00')
) AS v(id, activity_id, member_id, code, checking_attendence, check_in, check_out)
WHERE EXISTS (SELECT 1 FROM public.youth_union_members m WHERE m.id = v.member_id)
ON CONFLICT (id) DO NOTHING;

-- Cập nhật sequence
SELECT setval('public.youth_union_member_activity_maps_id_seq',
  (SELECT MAX(id) FROM public.youth_union_member_activity_maps), true);

-- ============================================================
-- KIỂM TRA KẾT QUẢ
-- ============================================================
SELECT a.name AS activity_name, a.status,
  COUNT(m.id) AS registered,
  SUM(CASE WHEN m.checking_attendence >= 1 THEN 1 ELSE 0 END) AS attended
FROM public.activities a
LEFT JOIN public.youth_union_member_activity_maps m ON a.id = m.activity_id
GROUP BY a.id, a.name, a.status
ORDER BY a.id;
