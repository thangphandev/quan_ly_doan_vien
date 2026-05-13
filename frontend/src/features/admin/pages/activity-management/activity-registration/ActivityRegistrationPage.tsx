import { useEffect, useMemo, useState } from 'react';
import {
  Button,
  Card,
  Col,
  Descriptions,
  Input,
  Modal,
  Row,
  Select,
  Space,
  Tag,
  Typography,
  message,
} from 'antd';
import { ArrowLeftOutlined, CalendarOutlined, ReloadOutlined, SearchOutlined, UserOutlined } from '@ant-design/icons';
import { useNavigate } from '@tanstack/react-router';
import type { ColumnsType, TablePaginationConfig } from 'antd/es/table';
import { BaseAntTable } from '../../../../../components/tables/BaseAntTable';
import type { Activity } from '../../../../../app-types/activity';
import ActivityService from '../../../../../services/api/activity.service';

const { Search } = Input;
const { Title } = Typography;

interface RegistrationRecord {
  id: number;
  activityId: number;
  activity: Activity;
  memberId: number;
  member: {
    id: number;
    code: string;
    fullName: string;
    email: string;
    phoneNumber?: string;
  };
  registeredAt: string;
  attendanceStatus?: 'registered' | 'attended' | 'absent' | 'late';
  notes?: string;
  approvalStatus?: 'pending' | 'approved' | 'rejected';
  isArchived?: boolean;
}

const mockActivities: Activity[] = [
  {
    id: 1,
    code: 'EVENT-1778131979786',
    name: 'Thực tập sư phạm',
    description: 'Hoạt động thực tập',
    activityType: 'khac',
    startDate: '2026-05-06T17:00:00Z',
    endDate: '2026-05-06T19:00:00Z',
    location: 'Hội trường A1',
    maxParticipants: 200,
    currentParticipants: 0,
    status: 'planned',
  },
  {
    id: 2,
    code: 'EVENT-1778128189877',
    name: 'Mùa sữa chua',
    description: 'Hoạt động tình nguyện',
    activityType: 'khac',
    startDate: '2026-05-05T17:00:00Z',
    endDate: '2026-05-05T19:00:00Z',
    location: 'Hội trường A1',
    maxParticipants: 200,
    currentParticipants: 0,
    status: 'planned',
  },
];

const mockMembers = [
  { id: 1, code: 'DV001', fullName: 'Nguyễn Văn An', email: 'nguyenvanan@example.com' },
  { id: 2, code: 'DV002', fullName: 'Trần Thị Bình', email: 'tranthibinh@example.com' },
  { id: 3, code: 'DV003', fullName: 'Lê Văn Cường', email: 'levancuong@example.com' },
  { id: 8, code: 'DV008', fullName: 'Bùi Thị Hoa', email: 'buithihoa@example.com' },
  { id: 9, code: 'DV009', fullName: 'Đặng Văn Hùng', email: 'dangvanhung@example.com' },
];

const mockRegistrations = (activities: Activity[]): RegistrationRecord[] => [
  {
    id: 1,
    activityId: 1,
    activity: activities[0],
    memberId: 1,
    member: mockMembers[0],
    registeredAt: '2024-11-15T10:30:00Z',
    attendanceStatus: 'registered',
    approvalStatus: 'approved',
    isArchived: false,
  },
  {
    id: 2,
    activityId: 1,
    activity: activities[0],
    memberId: 2,
    member: mockMembers[1],
    registeredAt: '2024-11-16T09:15:00Z',
    attendanceStatus: 'attended',
    approvalStatus: 'approved',
    isArchived: false,
  },
  {
    id: 3,
    activityId: 1,
    activity: activities[0],
    memberId: 3,
    member: mockMembers[2],
    registeredAt: '2024-11-17T14:20:00Z',
    attendanceStatus: 'absent',
    approvalStatus: 'approved',
    isArchived: false,
  },
  {
    id: 8,
    activityId: 1,
    activity: activities[0],
    memberId: 8,
    member: mockMembers[3],
    registeredAt: '2024-11-22T10:00:00Z',
    attendanceStatus: 'attended',
    approvalStatus: 'approved',
    isArchived: false,
  },
  {
    id: 9,
    activityId: 2,
    activity: activities[1],
    memberId: 9,
    member: mockMembers[4],
    registeredAt: '2024-11-23T09:30:00Z',
    attendanceStatus: 'registered',
    approvalStatus: 'approved',
    isArchived: false,
  },
];

export default function ActivityRegistrationPage() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [registrations, setRegistrations] = useState<RegistrationRecord[]>([]);
  const [activities, setActivities] = useState<Activity[]>([]);
  const [selectedActivity, setSelectedActivity] = useState<number | undefined>();
  const [searchText, setSearchText] = useState('');
  const [detailModalVisible, setDetailModalVisible] = useState(false);
  const [selectedRegistration, setSelectedRegistration] = useState<RegistrationRecord | null>(null);
  const [pagination, setPagination] = useState({ current: 1, pageSize: 10, total: 0 });

  useEffect(() => {
    void fetchData();
  }, []);

  useEffect(() => {
    void fetchRegistrations();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedActivity, searchText, pagination.current, pagination.pageSize, activities.length]);

  const fetchData = async () => {
    try {
      setLoading(true);
      const activityRes = await ActivityService.getList({ page: 1, limit: 1000 });
      const list = activityRes?.data?.list || [];
      setActivities(list.length ? list : mockActivities);
    } catch (error) {
      console.error(error);
      message.error('Không tải được dữ liệu từ hệ thống');
      setActivities(mockActivities);
    } finally {
      setLoading(false);
    }
  };

  const fetchRegistrations = async () => {
    try {
      setLoading(true);
      const sourceActivities = activities.length ? activities : mockActivities;
      let all: RegistrationRecord[] = [];

      for (const activity of sourceActivities) {
        if (selectedActivity && activity.id !== selectedActivity) continue;
        try {
          const res = await ActivityService.getRegisteredMembers(activity.id, { page: 1, limit: 1000 });
          const list = (res as any)?.data?.list || [];
          const rows: RegistrationRecord[] = list
            .map((p: any) => ({
              id: Number(p.id || 0),
              activityId: activity.id,
              activity,
              memberId: Number(p.memberId ?? p.member_id ?? p.member?.id ?? 0),
              member: {
                id: Number(p.member?.id ?? p.memberId ?? p.member_id ?? 0),
                code: p.member?.code || '',
                fullName: p.member?.fullName || p.member?.full_name || 'N/A',
                email: p.member?.email || '',
                phoneNumber: p.member?.phoneNumber || p.member?.phone_number || '',
              },
              registeredAt: p.registeredAt || p.created_at || '',
              attendanceStatus: p.attendanceStatus || 'registered',
              notes: p.notes,
              approvalStatus: p.approvalStatus || p.approval_status || 'approved',
              isArchived: Boolean(p.isArchived || p.is_archived),
            }))
            .filter((r) => r.approvalStatus === 'approved' && !r.isArchived);
          all = all.concat(rows);
        } catch {
          // ignore, fallback mock below
        }
      }

      if (!all.length) {
        const mock = mockRegistrations(sourceActivities);
        all = selectedActivity ? mock.filter((r) => r.activityId === selectedActivity) : mock;
      }

      const keyword = searchText.trim().toLowerCase();
      if (keyword) {
        all = all.filter(
          (r) =>
            r.member.fullName.toLowerCase().includes(keyword) ||
            r.member.code.toLowerCase().includes(keyword) ||
            r.member.email.toLowerCase().includes(keyword) ||
            r.activity.name.toLowerCase().includes(keyword) ||
            r.activity.code.toLowerCase().includes(keyword),
        );
      }

      const start = (pagination.current - 1) * pagination.pageSize;
      const end = start + pagination.pageSize;
      setRegistrations(all.slice(start, end));
      setPagination((prev) => ({ ...prev, total: all.length }));
    } finally {
      setLoading(false);
    }
  };

  const getAttendanceStatusTag = (status?: string) => {
    const statusMap: Record<string, { color: string; text: string }> = {
      registered: { color: 'blue', text: 'Đã đăng ký' },
      attended: { color: 'green', text: 'Đã tham gia' },
      absent: { color: 'red', text: 'Vắng mặt' },
      late: { color: 'orange', text: 'Đi muộn' },
    };
    const config = statusMap[status || 'registered'] || statusMap.registered;
    return <Tag color={config.color}>{config.text}</Tag>;
  };

  const columns: ColumnsType<RegistrationRecord> = useMemo(
    () => [
      {
        title: 'STT',
        key: 'index',
        width: 60,
        render: (_, __, index) => (pagination.current - 1) * pagination.pageSize + index + 1,
      },
      {
        title: 'Mã hoạt động',
        dataIndex: ['activity', 'code'],
        key: 'activityCode',
        width: 140,
        render: (code: string) => <Tag color="blue">{code}</Tag>,
      },
      { title: 'Tên hoạt động', dataIndex: ['activity', 'name'], key: 'activityName', width: 220 },
      { title: 'Mã đoàn viên', dataIndex: ['member', 'code'], key: 'memberCode', width: 120 },
      { title: 'Họ tên', dataIndex: ['member', 'fullName'], key: 'memberName', width: 180 },
      { title: 'Email', dataIndex: ['member', 'email'], key: 'memberEmail', width: 220 },
      {
        title: 'Ngày đăng ký',
        dataIndex: 'registeredAt',
        key: 'registeredAt',
        width: 150,
        render: (date: string) =>
          date ? new Date(date).toLocaleString('vi-VN', { dateStyle: 'short', timeStyle: 'short' }) : '-',
      },
      {
        title: 'Trạng thái',
        dataIndex: 'attendanceStatus',
        key: 'attendanceStatus',
        width: 120,
        render: (status: string) => getAttendanceStatusTag(status),
      },
    ],
    [pagination.current, pagination.pageSize],
  );

  const handleTableChange = (info: TablePaginationConfig) => {
    setPagination((prev) => ({
      ...prev,
      current: info.current || 1,
      pageSize: info.pageSize || 10,
    }));
  };

  return (
    <div style={{ backgroundColor: 'var(--background-color)', minHeight: '100vh', padding: '24px' }}>
      <Card>
        <div style={{ marginBottom: 16 }}>
          <Row justify="space-between" align="middle" gutter={[16, 16]}>
            <Col xs={24} sm={12} md={8} lg={7}>
              <Search
                placeholder="Tìm kiếm theo tên, mã đoàn viên, email hoặc tên hoạt động..."
                allowClear
                enterButton={<Button type="primary" icon={<SearchOutlined />} />}
                onSearch={(v) => {
                  setSearchText(v);
                  setPagination((p) => ({ ...p, current: 1 }));
                }}
              />
            </Col>
            <Col>
              <Title level={3} style={{ margin: 0, color: 'var(--text-primary)' }}>
                Danh sách Đăng ký Đã Duyệt
              </Title>
            </Col>
            <Col>
              <Space size="middle">
                <Button icon={<ArrowLeftOutlined />} onClick={() => navigate({ to: '/admin/activity-management' })}>
                  Danh sách hoạt động
                </Button>
                <Select
                  placeholder="Lọc theo hoạt động"
                  style={{ width: 220 }}
                  allowClear
                  showSearch
                  optionFilterProp="label"
                  onChange={(value) => {
                    setSelectedActivity(value);
                    setPagination((p) => ({ ...p, current: 1 }));
                  }}
                  options={activities.map((a) => ({ value: a.id, label: `${a.code} - ${a.name}` }))}
                />
                <Button icon={<ReloadOutlined />} onClick={fetchRegistrations} loading={loading}>
                  Tải lại
                </Button>
              </Space>
            </Col>
          </Row>
        </div>

        <BaseAntTable
          columns={columns}
          data={registrations}
          rowKey={(record) => `${record.activityId}-${record.memberId}`}
          loading={loading}
          pagination={{
            current: pagination.current,
            pageSize: pagination.pageSize,
            total: pagination.total,
            showSizeChanger: true,
            showQuickJumper: true,
            showTotal: (total, range) => `${range[0]}-${range[1]} của ${total} đăng ký`,
          }}
          onChange={handleTableChange}
          scroll={{ x: 1400 }}
          size="middle"
          responsive
          compactOnMobile
          onRow={(record) => ({ onClick: () => { setSelectedRegistration(record); setDetailModalVisible(true); } })}
        />
      </Card>

      <Modal
        title="Chi tiết Đăng ký"
        open={detailModalVisible}
        onCancel={() => setDetailModalVisible(false)}
        footer={[<Button key="close" onClick={() => setDetailModalVisible(false)}>Đóng</Button>]}
        width={700}
      >
        {selectedRegistration && (
          <Descriptions column={1} bordered>
            <Descriptions.Item label="Hoạt động">
              <Space>
                <Tag color="blue">{selectedRegistration.activity.code}</Tag>
                <span>{selectedRegistration.activity.name}</span>
              </Space>
            </Descriptions.Item>
            <Descriptions.Item label="Đoàn viên">
              <Space>
                <UserOutlined />
                <span>
                  {selectedRegistration.member.code} - {selectedRegistration.member.fullName}
                </span>
              </Space>
            </Descriptions.Item>
            <Descriptions.Item label="Email">{selectedRegistration.member.email}</Descriptions.Item>
            {selectedRegistration.member.phoneNumber && (
              <Descriptions.Item label="Số điện thoại">{selectedRegistration.member.phoneNumber}</Descriptions.Item>
            )}
            <Descriptions.Item label="Ngày đăng ký">
              <Space>
                <CalendarOutlined />
                <span>
                  {new Date(selectedRegistration.registeredAt).toLocaleString('vi-VN', {
                    dateStyle: 'full',
                    timeStyle: 'short',
                  })}
                </span>
              </Space>
            </Descriptions.Item>
            <Descriptions.Item label="Trạng thái">
              {getAttendanceStatusTag(selectedRegistration.attendanceStatus)}
            </Descriptions.Item>
            {selectedRegistration.notes && (
              <Descriptions.Item label="Ghi chú">{selectedRegistration.notes}</Descriptions.Item>
            )}
          </Descriptions>
        )}
      </Modal>
    </div>
  );
}
