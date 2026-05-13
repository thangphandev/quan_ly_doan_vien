#!/bin/bash
# =============================================================================
# Script khởi tạo CSDL - chạy tự động khi PostgreSQL container lần đầu start
# =============================================================================

set -e

echo "======================================================"
echo "  Bắt đầu khởi tạo CSDL từ file dump..."
echo "======================================================"

# Xử lý file dump: bỏ dòng \restrict (DataGrip-specific, không tương thích psql)
DUMP_FILE="/docker-entrypoint-initdb.d/dump/postgres_localhost-2026_05_11_23_28_29-dump.sql"
CLEAN_DUMP="/tmp/clean_dump.sql"

echo ">> Đọc và làm sạch file dump..."
grep -v '\\restrict' "$DUMP_FILE" > "$CLEAN_DUMP"

echo ">> Restore CSDL vào database: $POSTGRES_DB"
psql -v ON_ERROR_STOP=0 --username "$POSTGRES_USER" --dbname "$POSTGRES_DB" -f "$CLEAN_DUMP"

echo "======================================================"
echo "  Khởi tạo CSDL hoàn thành!"
echo "======================================================"
