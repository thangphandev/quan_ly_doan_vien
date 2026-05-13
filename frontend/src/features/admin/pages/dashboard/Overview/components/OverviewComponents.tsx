import { CalendarOutlined, RiseOutlined, TeamOutlined, UserOutlined } from '@ant-design/icons';
import { Empty, Tag } from 'antd';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type {
  ActivityData,
  DashboardStats,
  ScoreData,
  TypeData,
  UpcomingEvent,
} from '@/services/api/dashboard.service';

const COLORS = ['#10b981', '#3b82f6', '#f59e0b', '#ef4444'];

export const QuickStats = ({ stats }: { stats: DashboardStats }) => {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 md:gap-6">
      <div className="bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl shadow-lg p-6 text-white transform hover:scale-105 transition-all duration-300">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-blue-100 text-sm font-medium">Tổng Đoàn viên</p>
            <p className="text-3xl font-bold mt-2">{stats.members}</p>
          </div>
          <div className="bg-white/20 p-3 rounded-full">
            <UserOutlined className="text-2xl" />
          </div>
        </div>
      </div>

      <div className="bg-gradient-to-br from-purple-500 to-purple-600 rounded-xl shadow-lg p-6 text-white transform hover:scale-105 transition-all duration-300">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-purple-100 text-sm font-medium">Chi đoàn</p>
            <p className="text-3xl font-bold mt-2">{stats.branches}</p>
          </div>
          <div className="bg-white/20 p-3 rounded-full">
            <TeamOutlined className="text-2xl" />
          </div>
        </div>
      </div>

      <div className="bg-gradient-to-br from-orange-500 to-orange-600 rounded-xl shadow-lg p-6 text-white transform hover:scale-105 transition-all duration-300">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-orange-100 text-sm font-medium">Hoạt động tháng này</p>
            <p className="text-3xl font-bold mt-2">{stats.activities}</p>
          </div>
          <div className="bg-white/20 p-3 rounded-full">
            <CalendarOutlined className="text-2xl" />
          </div>
        </div>
      </div>

      <div className="bg-gradient-to-br from-green-500 to-green-600 rounded-xl shadow-lg p-6 text-white transform hover:scale-105 transition-all duration-300">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-green-100 text-sm font-medium">Tỷ lệ tham gia</p>
            <p className="text-3xl font-bold mt-2">{stats.participation}%</p>
          </div>
          <div className="bg-white/20 p-3 rounded-full">
            <RiseOutlined className="text-2xl" />
          </div>
        </div>
      </div>
    </div>
  );
};

export const ActivityCharts = ({
  activityData,
  scoreData,
  typeData,
}: {
  activityData: ActivityData[];
  scoreData: ScoreData[];
  typeData: TypeData[];
}) => {
  return (
    <>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 md:gap-6">
        <div className="bg-white rounded-xl p-6 shadow-md border border-gray-100 hover:shadow-lg transition-shadow">
          <h2 className="font-semibold text-gray-800 mb-4 flex items-center gap-2">
            <span className="text-xl">📊</span>
            <span>Số hoạt động theo tháng</span>
          </h2>
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={activityData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="month" stroke="#666" />
              <YAxis stroke="#666" />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#fff',
                  border: '1px solid #e5e7eb',
                  borderRadius: '8px',
                }}
              />
              <Bar dataKey="count" fill="#3b82f6" radius={[8, 8, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-white rounded-xl p-6 shadow-md border border-gray-100 hover:shadow-lg transition-shadow">
          <h2 className="font-semibold text-gray-800 mb-4 flex items-center gap-2">
            <span className="text-xl">📈</span>
            <span>Điểm rèn luyện trung bình</span>
          </h2>
          <ResponsiveContainer width="100%" height={280}>
            <LineChart data={scoreData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="semester" stroke="#666" />
              <YAxis stroke="#666" domain={[0, 100]} />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#fff',
                  border: '1px solid #e5e7eb',
                  borderRadius: '8px',
                }}
              />
              <Line
                type="monotone"
                dataKey="avg"
                stroke="#10b981"
                strokeWidth={3}
                dot={{ r: 6, fill: '#10b981' }}
                activeDot={{ r: 8 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* <div className="bg-white rounded-xl p-6 shadow-md border border-gray-100 hover:shadow-lg transition-shadow h-full">
        <h2 className="font-semibold text-gray-800 mb-4 flex items-center gap-2">
          <span className="text-xl">🧩</span>
          <span>Phân loại Đoàn viên</span>
        </h2>
        <ResponsiveContainer width="100%" height={280}>
          <PieChart>
            <Pie
              data={typeData as unknown as Record<string, unknown>[]}
              cx="50%"
              cy="50%"
              labelLine={false}
              outerRadius={90}
              dataKey="value"
              label={({ name, percent }) =>
                `${name} ${percent ? (percent * 100).toFixed(0) : 0}%`
              }
            >
              {typeData.map((item, index) => (
                <Cell key={`cell-${item.name}`} fill={COLORS[index % COLORS.length]} />
              ))}
            </Pie>
            <Tooltip />
            <Legend />
          </PieChart>
        </ResponsiveContainer>
      </div> */}
    </>
  );
};

export const UpcomingEventsList = ({
  upcomingEvents,
  formatDate,
}: {
  upcomingEvents: UpcomingEvent[];
  formatDate: (date: string) => string;
}) => {
  return (
    <div className="bg-white rounded-xl p-6 shadow-md border border-gray-100 hover:shadow-lg transition-shadow h-full">
      <h2 className="font-semibold text-gray-800 mb-4 flex items-center gap-2">
        <span className="text-xl">📅</span>
        <span>Hoạt động sắp tới</span>
      </h2>
      <div className="space-y-3 max-h-[280px] overflow-y-auto">
        {upcomingEvents.length > 0 ? (
          upcomingEvents.map((event: any) => (
            <div
              key={event.id}
              className="p-4 border border-gray-100 rounded-lg hover:border-blue-300 hover:bg-blue-50 transition-all cursor-pointer group"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex-1">
                  <p className="font-medium text-gray-800 group-hover:text-blue-600 transition-colors">
                    {event.title}
                  </p>
                  <div className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-3 mt-1 text-sm text-gray-500">
                    <span className="flex items-center gap-1">
                      <CalendarOutlined />
                      {formatDate(event.date)}
                    </span>
                    <span className="hidden sm:inline">•</span>
                    <span>{event.location}</span>
                  </div>
                </div>
                <span
                  className={`px-2 py-1 text-xs rounded-full ${
                    event.status === 'confirmed'
                      ? 'bg-green-100 text-green-700'
                      : event.status === 'pending'
                      ? 'bg-yellow-100 text-yellow-700'
                      : 'bg-red-100 text-red-700'
                  }`}
                >
                  {event.status === 'confirmed'
                    ? 'Đã xác nhận'
                    : event.status === 'pending'
                    ? 'Chờ xác nhận'
                    : 'Đã hủy'}
                </span>
              </div>
            </div>
          ))
        ) : (
          <Empty description="Chưa có hoạt động sắp tới" />
        )}
      </div>
    </div>
  );
};
