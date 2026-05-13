import { useEffect, useMemo, useState } from 'react';
import { Card, Table, Tag, Button, Space, message } from 'antd';
import apiClient from '../../../../../base/interceptors/axios.instance';
import {
  ReportFiltersSection,
  ReportActionsCard,
  ReportSummaryCards,
  ReportTableCard,
} from './components/ReportComponents';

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

interface ReportApiResponse {
  data?: {
    branchReport?: BranchReport[];
    list?: BranchReport[];
    items?: BranchReport[];
  };
  metadata?: {
    branchReport?: BranchReport[];
    list?: BranchReport[];
    items?: BranchReport[];
  };
  branchReport?: BranchReport[];
  list?: BranchReport[];
  items?: BranchReport[];
}

const FALLBACK_DATA: BranchReport[] = [
  { branch: 'CTK14A', activities: 14, participants: 220, avgPoint: 86 },
  { branch: 'CTK14B', activities: 11, participants: 185, avgPoint: 80 },
  { branch: 'CTK15A', activities: 15, participants: 245, avgPoint: 88 },
  { branch: 'CTK15B', activities: 10, participants: 170, avgPoint: 79 },
];

const YEARS = ['2024', '2025', '2026'];
const SEMESTERS = ['HK1', 'HK2'];

const ReportsDashboard = () => {
  const [exportingExcel, setExportingExcel] = useState(false);
  const [exportingPdf, setExportingPdf] = useState(false);
  const [loadingReport, setLoadingReport] = useState(false);
  const [isFallback, setIsFallback] = useState(false);

  const [filters, setFilters] = useState<ReportFilters>({
    year: '2025',
    semester: 'HK1',
    type: 'activity',
  });

  const [branchReport, setBranchReport] = useState<BranchReport[]>([]);

  const fetchReport = async (currentFilters: ReportFilters) => {
    setLoadingReport(true);
    try {
      const res = await apiClient.get<ReportApiResponse>('/dashboard/report', {
        params: {
          ...currentFilters,
          _ts: Date.now(), // chống 304 cache
        },
        headers: {
          'Cache-Control': 'no-cache',
          Pragma: 'no-cache',
        },
      });

      const payload = res?.data || {};
      const rows =
        payload?.data?.branchReport ??
        payload?.data?.list ??
        payload?.data?.items ??
        payload?.metadata?.branchReport ??
        payload?.metadata?.list ??
        payload?.metadata?.items ??
        payload?.branchReport ??
        payload?.list ??
        payload?.items ??
        [];

      if (!Array.isArray(rows) || rows.length === 0) {
        setBranchReport(FALLBACK_DATA);
        setIsFallback(true);
        message.warning('API chưa có dữ liệu, đang hiển thị dữ liệu mẫu');
        return;
      }

      const normalized = rows.map((r) => ({
        branch: r.branch ?? '',
        activities: Number(r.activities ?? 0),
        participants: Number(r.participants ?? 0),
        avgPoint: Number(r.avgPoint ?? 0),
      }));

      setBranchReport(normalized);
      setIsFallback(false);
    } catch (error) {
      console.error('Load report error:', error);
      setBranchReport(FALLBACK_DATA);
      setIsFallback(true);
      message.error('Không tải được dữ liệu báo cáo từ server');
    } finally {
      setLoadingReport(false);
    }
  };

  useEffect(() => {
    fetchReport(filters);
  }, [filters]);

  const summary = useMemo(() => {
    const totalActivities = branchReport.reduce((sum, r) => sum + r.activities, 0);
    const totalParticipants = branchReport.reduce((sum, r) => sum + r.participants, 0);
    const avgPoint =
      branchReport.length > 0
        ? branchReport.reduce((sum, r) => sum + r.avgPoint, 0) / branchReport.length
        : 0;

    return {
      totalActivities,
      totalParticipants,
      avgPoint: avgPoint.toFixed(1),
    };
  }, [branchReport]);

  const handleExportExcel = async () => {
    setExportingExcel(true);
    try {
      const res = await apiClient.get('/dashboard/report/export', {
        params: { format: 'excel', ...filters },
      });

      const fileUrl = res?.data?.data?.url || res?.data?.url || '';
      message.success(`Xuất Excel thành công${fileUrl ? `: ${fileUrl}` : ''}`);
    } catch (error) {
      console.error('Export excel error:', error);
      message.error('Có lỗi khi xuất báo cáo Excel');
    } finally {
      setExportingExcel(false);
    }
  };

  const handleExportPDF = async () => {
    setExportingPdf(true);
    try {
      const res = await apiClient.get('/dashboard/report/export', {
        params: { format: 'pdf', ...filters },
      });

      const fileUrl = res?.data?.data?.url || res?.data?.url || '';
      message.success(`Xuất PDF thành công${fileUrl ? `: ${fileUrl}` : ''}`);
    } catch (error) {
      console.error('Export pdf error:', error);
      message.error('Có lỗi khi xuất báo cáo PDF');
    } finally {
      setExportingPdf(false);
    }
  };

  const handlePreview = () => {
    message.info('Đang tải lại dữ liệu theo bộ lọc...');
    fetchReport(filters);
  };

  return (
    <div className="p-4 md:p-6 space-y-6 bg-gray-50 min-h-screen animate-fadeIn">
      <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Báo cáo</h1>
          <p className="text-gray-500 text-sm mt-1">
            Tổng hợp và xuất báo cáo hoạt động, điểm rèn luyện, Đoàn viên
          </p>
        </div>

        <ReportFiltersSection filters={filters} setFilters={setFilters} />
      </div>

      <ReportActionsCard
        filters={filters}
        handlePreview={handlePreview}
        handleExportExcel={handleExportExcel}
        handleExportPDF={handleExportPDF}
        exportingExcel={exportingExcel}
        exportingPdf={exportingPdf}
      />

      <ReportSummaryCards summary={summary} />

      <ReportTableCard
        filters={filters}
        isFallback={isFallback}
        loadingReport={loadingReport}
        branchReport={branchReport}
      />
    </div>
  );
};

export default ReportsDashboard;