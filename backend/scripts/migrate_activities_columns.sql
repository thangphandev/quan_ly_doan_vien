-- ============================================================
-- MIGRATION: Thêm các cột còn thiếu vào bảng activities
-- Chạy file này trong DataGrip trước khi chạy seed_activities.sql
-- ============================================================

-- Thêm activity_type nếu chưa có
ALTER TABLE public.activities
  ADD COLUMN IF NOT EXISTS activity_type     VARCHAR(50)  DEFAULT NULL,
  ADD COLUMN IF NOT EXISTS organizer         VARCHAR(255) DEFAULT NULL,
  ADD COLUMN IF NOT EXISTS max_participants  INTEGER      DEFAULT NULL,
  ADD COLUMN IF NOT EXISTS current_participants INTEGER   DEFAULT 0,
  ADD COLUMN IF NOT EXISTS status            VARCHAR(20)  DEFAULT 'planned',
  ADD COLUMN IF NOT EXISTS images            JSONB        DEFAULT NULL,
  ADD COLUMN IF NOT EXISTS documents         JSONB        DEFAULT NULL;

-- Cập nhật giá trị mặc định cho các dòng cũ
UPDATE public.activities
SET status = 'planned'
WHERE status IS NULL;

-- Xem kết quả cấu trúc bảng
SELECT column_name, data_type, character_maximum_length, column_default, is_nullable
FROM information_schema.columns
WHERE table_schema = 'public' AND table_name = 'activities'
ORDER BY ordinal_position;
