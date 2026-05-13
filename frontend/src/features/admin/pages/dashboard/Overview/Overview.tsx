import { ReloadOutlined } from '@ant-design/icons';
import { Spin, message } from 'antd';
import { useEffect, useState } from 'react';
import DashboardService, {
  type ActivityData,
  type DashboardStats,
  type ScoreData,
  type TypeData,
  type UpcomingEvent,
} from '@/services/api/dashboard.service';
import { QuickStats, ActivityCharts, UpcomingEventsList } from './components/OverviewComponents';

const OverviewDashboard = () => {
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const [stats, setStats] = useState<DashboardStats>({
    members: 0,
    branches: 0,
    activities: 0,
    participation: 0,
  });
  const [activityData, setActivityData] = useState<ActivityData[]>([]);
  const [scoreData, setScoreData] = useState<ScoreData[]>([]);
  const [typeData, setTypeData] = useState<TypeData[]>([]);
  const [upcomingEvents, setUpcomingEvents] = useState<UpcomingEvent[]>([]);

  const COLORS = ['#10b981', '#3b82f6', '#f59e0b', '#ef4444'];

  const loadDashboardData = async () => {
    try {
      const res = await DashboardService.getOverview({ year: '2025', semester: 'HK1' });

      setStats(res.stats);
      setActivityData(res.activityData);
      setScoreData(res.scoreData);
      setTypeData(res.typeData);
      setUpcomingEvents(res.upcomingEvents);
    } catch (error) {
      console.error('Error loading dashboard data:', error);
      message.error('Không tải được dữ liệu tổng quan');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    loadDashboardData();
  }, []);

  const handleRefresh = () => {
    setRefreshing(true);
    loadDashboardData();
  };

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric' });
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Spin size="large" tip="Đang tải dữ liệu..." />
      </div>
    );
  }

  return (
    <div className="p-4 md:p-6 space-y-6 bg-gray-50 min-h-screen animate-fadeIn">
      {/* ============ PHẦN 1: HEADER ============ */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Tổng quan hệ thống</h1>
          <p className="text-gray-500 text-sm mt-1">Thống kê nhanh hoạt động Đoàn viên</p>
        </div>
        <button
          onClick={handleRefresh}
          disabled={refreshing}
          className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-200 rounded-lg hover:bg-gray-50 transition disabled:opacity-50"
        >
          <ReloadOutlined spin={refreshing} />
          <span className="text-sm font-medium">{refreshing ? 'Đang tải...' : 'Làm mới'}</span>
        </button>
      </div>

      <QuickStats stats={stats} />

      {/* ============ PHẦN 3: BIỂU ĐỒ HOẠT ĐỘNG ============ */}
      <ActivityCharts activityData={activityData} scoreData={scoreData} typeData={typeData} />

      {/* ============ PHẦN 4: LỊCH HOẠT ĐỘNG SẮP TỚI ============ */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 md:gap-6 mt-4 md:mt-6">
        <UpcomingEventsList upcomingEvents={upcomingEvents} formatDate={formatDate} />
      </div>
    </div>
  );
};

export default OverviewDashboard;
