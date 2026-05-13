import { Card, Table, Tag, Button, Space } from 'antd';
import {
  DownloadOutlined,
  FileExcelOutlined,
  FilePdfOutlined,
  EyeOutlined,
} from '@ant-design/icons';
import React from 'react';

type ReportType = 'activity' | 'point' | 'member';

interface BranchReport {
  branch: string;
  activities: number;
  participants: number;
  avgPoint: number;
}

interface ReportFilters {
  year: string;
  semester: string;
  type: ReportType;
}

const YEARS = ['2024', '2025', '2026'];
const SEMESTERS = ['HK1', 'HK2'];

export const ReportFiltersSection = ({
  filters,
  setFilters,
}: {
  filters: ReportFilters;
  setFilters: React.Dispatch<React.SetStateAction<ReportFilters>>;
}) => (
  <div className="flex flex-wrap gap-3">
    <div>
      <label className="block text-xs font-medium text-gray-500 mb-1">Mẫu báo cáo</label>
      <select
        className="px-3 py-2 rounded-lg border border-gray-200 bg-white text-sm"
        value={filters.type}
        onChange={(e) => setFilters((prev) => ({ ...prev, type: e.target.value as ReportType }))}
      >
        <option value="activity">Hoạt động & tham gia</option>
        <option value="point">Điểm rèn luyện theo chi đoàn</option>
        <option value="member">Danh sách Đoàn viên</option>
      </select>
    </div>

    <div>
      <label className="block text-xs font-medium text-gray-500 mb-1">Năm học</label>
      <select
        className="px-3 py-2 rounded-lg border border-gray-200 bg-white text-sm"
        value={filters.year}
        onChange={(e) => setFilters((prev) => ({ ...prev, year: e.target.value }))}
      >
        {YEARS.map((y) => (
          <option key={y} value={y}>
            {y} - {parseInt(y, 10) + 1}
          </option>
        ))}
      </select>
    </div>

    <div>
      <label className="block text-xs font-medium text-gray-500 mb-1">Học kỳ</label>
      <select
        className="px-3 py-2 rounded-lg border border-gray-200 bg-white text-sm"
        value={filters.semester}
        onChange={(e) => setFilters((prev) => ({ ...prev, semester: e.target.value }))}
      >
        {SEMESTERS.map((s) => (
          <option key={s} value={s}>
            {s}
          </option>
        ))}
      </select>
    </div>
  </div>
);

export const ReportActionsCard = ({
  filters,
  handlePreview,
  handleExportExcel,
  handleExportPDF,
  exportingExcel,
  exportingPdf,
}: {
  filters: ReportFilters;
  handlePreview: () => void;
  handleExportExcel: () => void;
  handleExportPDF: () => void;
  exportingExcel: boolean;
  exportingPdf: boolean;
}) => (
  <Card className="shadow-md">
    <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
      <div className="text-sm text-gray-600">
        <p className="mb-1">Báo cáo sẽ lấy dữ liệu theo:</p>
        <div className="flex flex-wrap gap-2">
          <Tag color="blue">
            {filters.semester} - {filters.year}
          </Tag>
          <Tag color="green">
            {filters.type === 'activity'
              ? 'Hoạt động & tham gia'
              : filters.type === 'point'
              ? 'Điểm rèn luyện'
              : 'Danh sách Đoàn viên'}
          </Tag>
        </div>
      </div>

      <Space wrap>
        <Button icon={<EyeOutlined />} onClick={handlePreview}>
          Xem trước
        </Button>
        <Button
          icon={<FileExcelOutlined />}
          onClick={handleExportExcel}
          loading={exportingExcel}
          style={{ backgroundColor: '#ecfdf5', borderColor: '#10b981', color: '#10b981' }}
        >
          Xuất Excel
        </Button>
        <Button
          icon={<FilePdfOutlined />}
          onClick={handleExportPDF}
          loading={exportingPdf}
          style={{ backgroundColor: '#fef2f2', borderColor: '#ef4444', color: '#ef4444' }}
        >
          Xuất PDF
        </Button>
      </Space>
    </div>
  </Card>
);

export const ReportSummaryCards = ({
  summary,
}: {
  summary: { totalActivities: number; totalParticipants: number; avgPoint: string };
}) => (
  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 md:gap-6 mt-10" style={{ marginTop: '24px' }}>
    <Card className="shadow-md">
      <p className="text-xs font-medium text-gray-500 mb-2">Tổng số hoạt động</p>
      <p className="text-3xl font-bold text-indigo-600">{summary.totalActivities}</p>
    </Card>
    <Card className="shadow-md">
      <p className="text-xs font-medium text-gray-500 mb-2">Tổng lượt tham gia</p>
      <p className="text-3xl font-bold text-emerald-600">{summary.totalParticipants}</p>
    </Card>
    <Card className="shadow-md">
      <p className="text-xs font-medium text-gray-500 mb-2">Điểm rèn luyện TB</p>
      <p className="text-3xl font-bold text-blue-600">{summary.avgPoint}</p>
    </Card>
  </div>
);

export const ReportTableCard = ({
  filters,
  isFallback,
  loadingReport,
  branchReport,
}: {
  filters: ReportFilters;
  isFallback: boolean;
  loadingReport: boolean;
  branchReport: BranchReport[];
}) => (
  <Card className="shadow-md">
    <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-4 gap-2">
      <h2 className="font-semibold text-gray-800 flex items-center gap-2">
        <DownloadOutlined className="text-blue-500" />
        <span>
          {filters.type === 'activity' && 'Báo cáo hoạt động & tham gia theo chi đoàn'}
          {filters.type === 'point' && 'Báo cáo điểm rèn luyện theo chi đoàn'}
          {filters.type === 'member' && 'Báo cáo tổng hợp Đoàn viên theo chi đoàn'}
        </span>
      </h2>
      <Tag color={isFallback ? 'orange' : 'green'}>
        {isFallback ? 'Dữ liệu mẫu' : 'Dữ liệu thật'}
      </Tag>
    </div>

    <Table
      loading={loadingReport}
      dataSource={branchReport}
      rowKey="branch"
      pagination={false}
      size="middle"
      scroll={{ x: 800 }}
      columns={[
        {
          title: 'Chi đoàn',
          dataIndex: 'branch',
          key: 'branch',
          fixed: 'left',
          render: (text: string) => <span className="font-medium text-gray-800">{text}</span>,
        },
        ...(filters.type !== 'member'
          ? [
              {
                title: 'Số hoạt động',
                dataIndex: 'activities',
                key: 'activities',
                align: 'center' as const,
              },
            ]
          : []),
        {
          title: filters.type === 'member' ? 'Số Đoàn viên' : 'Lượt tham gia',
          dataIndex: 'participants',
          key: 'participants',
          align: 'center' as const,
          render: (_: unknown, record: BranchReport) =>
            filters.type === 'member' ? Math.round(record.participants / 5) : record.participants,
        },
        ...(filters.type === 'point' || filters.type === 'activity'
          ? [
              {
                title: 'Điểm RL TB',
                dataIndex: 'avgPoint',
                key: 'avgPoint',
                align: 'center' as const,
                render: (point: number) => (
                  <span className="font-semibold text-emerald-600">{point}</span>
                ),
              },
            ]
          : []),
      ]}
    />
  </Card>
);
