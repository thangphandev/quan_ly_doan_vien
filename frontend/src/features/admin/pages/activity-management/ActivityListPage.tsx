import { useState, useEffect } from 'react';
import { Card, Table, Button, Input, Space, message, Select } from 'antd';
import { SearchOutlined, ReloadOutlined, UserAddOutlined } from '@ant-design/icons';
import { useNavigate } from '@tanstack/react-router';
import ActivityService from '../../../../services/api/activity.service';
import type { Activity, ActivityStatistics, ActivityStatus } from '../../../../app-types/activity';
import type { BasePaginatedResponse } from '../../../../base/models/basePaginated';
import { ActivityListStatisticsCards } from './components/ActivityListStatisticsCards';
import { useActivityListColumns } from './hooks/useActivityListColumns';

const { Search } = Input;

export default function ActivityListPage() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [activities, setActivities] = useState<Activity[]>([]);
  const [statistics, setStatistics] = useState<ActivityStatistics | null>(null);
  const [pagination, setPagination] = useState({
    current: 1,
    pageSize: 10,
    total: 0,
  });
  const [searchText, setSearchText] = useState('');
  const [statusFilter, setStatusFilter] = useState<ActivityStatus | undefined>();

  useEffect(() => {
    fetchActivities();
    fetchStatistics();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pagination.current, pagination.pageSize, searchText, statusFilter]);

  const fetchActivities = async () => {
    try {
      setLoading(true);
      const response: BasePaginatedResponse<Activity> = await ActivityService.getList({
        page: pagination.current,
        limit: pagination.pageSize,
        search: searchText,
        status: statusFilter,
      });

      const list = response?.data?.list || [];
      const enriched = await Promise.all(
        list.map(async (activity) => {
          try {
            const regRes = await ActivityService.getRegisteredMembers(activity.id, {
              page: 1,
              limit: 1,
            });
            const totalRegistered = Number(regRes?.data?.pagination?.total || 0);
            return {
              ...activity,
              currentParticipants: totalRegistered,
            };
          } catch {
            return activity;
          }
        }),
      );
      setActivities(enriched);
      setPagination((prev) => ({
        ...prev,
        total: response?.data?.pagination?.totalItems || 0,
      }));
    } catch (error) {
      message.error('Không thể tải danh sách hoạt động');
      console.error('Error fetching activities:', error);
      setActivities([]);
      setPagination((prev) => ({ ...prev, total: 0 }));
    } finally {
      setLoading(false);
    }
  };

  const fetchStatistics = async () => {
    try {
      const stats = await ActivityService.getActivityStatistics();
      setStatistics(stats);
    } catch (error) {
      console.error('Error fetching statistics:', error);
    }
  };

  const handleDelete = async (id: number) => {
    try {
      await ActivityService.delete(id);
      message.success('Xóa hoạt động thành công');
      fetchActivities();
      fetchStatistics();
    } catch (error) {
      message.error('Không thể xóa hoạt động');
      console.error('Error deleting activity:', error);
    }
  };

  const handleSearch = (value: string) => {
    setSearchText(value);
    setPagination((prev) => ({ ...prev, current: 1 }));
  };

  const handleStatusFilter = (value: ActivityStatus | undefined) => {
    setStatusFilter(value);
    setPagination((prev) => ({ ...prev, current: 1 }));
  };

  const handleTableChange = (newPagination: {
    current?: number;
    pageSize?: number;
    total?: number;
  }) => {
    setPagination({
      current: newPagination.current || 1,
      pageSize: newPagination.pageSize || 10,
      total: newPagination.total || 0,
    });
  };

  const columns = useActivityListColumns({ handleDelete });

  return (
    <div style={{ padding: '24px' }}>
      <Card>
        <div style={{ marginBottom: '24px' }}>
          <h2>Quản lý Hoạt động</h2>
        </div>

        {statistics && <ActivityListStatisticsCards statistics={statistics} />}

        <Space style={{ marginBottom: 16, width: '100%', justifyContent: 'space-between' }}>
          <Space>
            <Search
              placeholder="Tìm kiếm hoạt động..."
              allowClear
              enterButton={
                <Button
                  type="primary"
                  icon={<SearchOutlined />}
                  style={{
                    background:
                      'linear-gradient(135deg, var(--primary-color) 0%, var(--primary-light) 100%)',
                    border: 'none',
                    borderRadius: 8,
                    height: 36,
                  }}
                />
              }
              style={{ width: 300 }}
              onSearch={handleSearch}
            />
            <Select
              placeholder="Lọc theo trạng thái"
              style={{ width: 180 }}
              allowClear
              onChange={handleStatusFilter}
            >
              <Select.Option value="planned">Đã lên kế hoạch</Select.Option>
              <Select.Option value="ongoing">Đang diễn ra</Select.Option>
              <Select.Option value="completed">Đã hoàn thành</Select.Option>
              <Select.Option value="cancelled">Đã hủy</Select.Option>
            </Select>
          </Space>
          <Space>
            <Button icon={<ReloadOutlined />} onClick={fetchActivities}>
              Làm mới
            </Button>
            <Button
              onClick={() => navigate({ to: '/admin/activity-management/registration/select-type' })}
              style={{
                borderRadius: 10,
                height: 40,
                padding: '0 20px',
              }}
            >
              Đăng ký hoạt động
            </Button>
            <Button
              type="primary"
              icon={<UserAddOutlined />}
              onClick={() => navigate({ to: '/admin/activity-management/registration' })}
              style={{
                background:
                  'linear-gradient(135deg, var(--primary-color) 0%, var(--primary-light) 100%)',
                border: 'none',
                borderRadius: 10,
                height: 40,
                padding: '0 20px',
                boxShadow: '0 4px 12px rgba(21, 26, 166, 0.25)',
              }}
            >
              Sự kiện hoạt động
            </Button>
          </Space>
        </Space>

        <Table
          columns={columns}
          dataSource={activities}
          loading={loading}
          rowKey="id"
          pagination={pagination}
          onChange={handleTableChange}
          scroll={{ x: 1400 }}
        />
      </Card>
    </div>
  );
}
