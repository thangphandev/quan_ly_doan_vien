// Registration List Page - Danh sách đăng ký
import { useState, useEffect, useCallback } from 'react';
import {
  Card,
  Button,
  Input,
  Space,
  Popconfirm,
  message,
  Select,
  Tag,
  Tooltip,
  Modal,
  Descriptions,
  Row,
  Col,
  Typography,
} from 'antd';
import {
  SearchOutlined,
  ReloadOutlined,
  EyeOutlined,
  CloseCircleOutlined,
  UserOutlined,
  CalendarOutlined,
  EditOutlined,
  InboxOutlined,
  CheckOutlined,
  ArrowLeftOutlined,
} from '@ant-design/icons';
import { useLocation, useNavigate } from '@tanstack/react-router';
import ActivityService from '../../../../../services/api/activity.service';
import type { Activity, ActivityParticipant } from '../../../../../app-types/activity';
import type { BasePaginatedResponse } from '../../../../../base/models/basePaginated';
import type { ColumnsType, TablePaginationConfig } from 'antd/es/table';
import { useRole } from '../../../../../hooks/useRole';
import { BaseAntTable } from '../../../../../components/tables/BaseAntTable';

const { Search } = Input;
const { Title } = Typography;

type ApiParticipant = {
  id?: number;
  memberId?: number;
  member_id?: number;
  registeredAt?: string;
  created_at?: string;
  checking_attendence?: number;
  approval_status?: 'pending' | 'approved' | 'rejected';
  note?: string;
  is_archived?: boolean;
  member?: {
    id?: number;
    code?: string;
    fullName?: string;
    full_name?: string;
    email?: string;
    phoneNumber?: string;
    phone_number?: string;
  };
};

const mapAttendance = (
  value?: number,
): 'registered' | 'attended' | 'absent' | 'late' => {
  // 0: registered, 1: attended, 2: late, 3: absent (quy ước hiện tại)
  if (value === 1) return 'attended';
  if (value === 2) return 'late';
  if (value === 3) return 'absent';
  return 'registered';
};

const mapParticipantToRecord = (activity: Activity, p: ApiParticipant): RegistrationRecord => ({
  id: Number(p.id ?? `${activity.id}${p.memberId ?? p.member_id ?? 0}`),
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
  registeredAt: p.registeredAt || p.created_at || new Date().toISOString(),
  attendanceStatus: mapAttendance(p.checking_attendence),
  approvalStatus: p.approval_status || 'pending',
  notes: p.note,
  isArchived: !!p.is_archived,
});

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

export default function RegistrationListPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { isAdmin, hasAnyRole } = useRole();
  const [loading, setLoading] = useState(false);
  const [registrations, setRegistrations] = useState<RegistrationRecord[]>([]);
  const [activities, setActivities] = useState<Activity[]>([]);
  const [selectedActivity, setSelectedActivity] = useState<number | undefined>();
  const [pagination, setPagination] = useState({
    current: 1,
    pageSize: 10,
    total: 0,
  });
  const [searchText, setSearchText] = useState('');
  const [detailModalVisible, setDetailModalVisible] = useState(false);
  const [selectedRegistration, setSelectedRegistration] = useState<RegistrationRecord | null>(null);
  const [editModalVisible, setEditModalVisible] = useState(false);
  const [editingRegistration, setEditingRegistration] = useState<RegistrationRecord | null>(null);

  // Kiểm tra quyền duyệt (admin, bí thư, phó bí thư)
  const canApprove = isAdmin() || hasAnyRole(['BCH', 'MODERATOR']);

  useEffect(() => {
    const match = location.pathname.match(/\/admin\/activity-management\/(\d+)\/registration$/);
    if (!match) return;
    const activityId = Number(match[1]);
    if (!Number.isNaN(activityId)) {
      setSelectedActivity(activityId);
      setPagination((prev) => ({ ...prev, current: 1 }));
    }
  }, [location.pathname]);

  useEffect(() => {
    fetchActivities();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (activities.length > 0 || selectedActivity) {
      fetchRegistrations();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pagination.current, pagination.pageSize, searchText, selectedActivity, activities.length]);

  const fetchActivities = async () => {
    try {
      const response: BasePaginatedResponse<Activity> = await ActivityService.getList({
        page: 1,
        limit: 1000,
      });
      setActivities(response.data.list || []);
    } catch (error) {
      message.error('Không thể tải danh sách hoạt động');
      setActivities([]);
    }
  };

  const fetchRegistrations = async () => {
    try {
      setLoading(true);
      const allRegistrations: RegistrationRecord[] = [];

      let activitiesToFetch = activities;
      if (selectedActivity) {
        activitiesToFetch = activities.filter((a) => a.id === selectedActivity);
      }

      for (const activity of activitiesToFetch) {
        try {
          const participantsRes = await ActivityService.getRegisteredMembers(activity.id, {
            page: 1,
            limit: 1000,
          });
          const participants = ((participantsRes as any)?.data?.list || []) as ApiParticipant[];
          const mapped = (participants || []).map((p) => mapParticipantToRecord(activity, p));
          allRegistrations.push(...mapped);
        } catch (e) {
          // bỏ qua activity lỗi, không fallback mock nữa
          console.error(`load participants failed for activity ${activity.id}`, e);
        }
      }

      let filtered = allRegistrations;
      if (searchText) {
        const lower = searchText.toLowerCase();
        filtered = allRegistrations.filter(
          (r) =>
            r.member.fullName.toLowerCase().includes(lower) ||
            r.member.code.toLowerCase().includes(lower) ||
            r.member.email.toLowerCase().includes(lower) ||
            r.activity.name.toLowerCase().includes(lower) ||
            r.activity.code.toLowerCase().includes(lower),
        );
      }

      const startIndex = (pagination.current - 1) * pagination.pageSize;
      const endIndex = startIndex + pagination.pageSize;
      setRegistrations(filtered.slice(startIndex, endIndex));
      setPagination((prev) => ({ ...prev, total: filtered.length }));
    } catch (error) {
      message.error('Không thể tải danh sách đăng ký');
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (value: string) => {
    setSearchText(value);
    setPagination((prev) => ({ ...prev, current: 1 }));
  };

  const handleActivityFilter = (value: number | undefined) => {
    setSelectedActivity(value);
    setPagination((prev) => ({ ...prev, current: 1 }));
  };

  const handleTableChange = (paginationInfo: TablePaginationConfig) => {
    setPagination({
      current: paginationInfo.current || 1,
      pageSize: paginationInfo.pageSize || 10,
      total: paginationInfo.total || 0,
    });
  };

  const handleViewDetail = (record: RegistrationRecord) => {
    setSelectedRegistration(record);
    setDetailModalVisible(true);
  };

  const handleApprove = async (record: RegistrationRecord) => {
    try {
      await ActivityService.approveRegistration(record.id);
      message.success('Duyệt đăng ký thành công');
      fetchRegistrations();
    } catch (error) {
      message.error('Không thể duyệt đăng ký');
    }
  };

  const handleReject = async (record: RegistrationRecord) => {
    try {
      await ActivityService.rejectRegistration(record.id);
      message.success('Từ chối đăng ký thành công');
      fetchRegistrations();
    } catch (error) {
      message.error('Không thể từ chối đăng ký');
    }
  };

  const handleArchive = async (record: RegistrationRecord) => {
    try {
      await ActivityService.archiveRegistration(record.id);
      message.success('Lưu trữ đăng ký thành công');
      fetchRegistrations();
    } catch (error) {
      message.error('Không thể lưu trữ đăng ký');
    }
  };

  const handleUnarchive = async (record: RegistrationRecord) => {
    try {
      await ActivityService.unarchiveRegistration(record.id);
      message.success('Hủy lưu trữ đăng ký thành công');
      fetchRegistrations();
    } catch (error) {
      message.error('Không thể hủy lưu trữ đăng ký');
    }
  };

  const handleEdit = (record: RegistrationRecord) => {
    setEditingRegistration(record);
    setEditModalVisible(true);
  };

  const handleSaveEdit = async (values: any) => {
    try {
      // TODO: Gọi API cập nhật đăng ký
      setRegistrations((prev) =>
        prev.map((r) => (r.id === editingRegistration?.id ? { ...r, ...values } : r)),
      );
      message.success('Cập nhật đăng ký thành công');
      setEditModalVisible(false);
      setEditingRegistration(null);
    } catch (error) {
      message.error('Không thể cập nhật đăng ký');
      console.error('Error updating registration:', error);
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

  const columns: ColumnsType<RegistrationRecord> = [
    {
      title: 'STT',
      key: 'index',
      width: 60,
      responsive: ['sm'],
      render: (_, __, index) => {
        return (pagination.current - 1) * pagination.pageSize + index + 1;
      },
    },
    {
      title: 'Mã hoạt động',
      dataIndex: ['activity', 'code'],
      key: 'activityCode',
      width: 170,
      ellipsis: true,
      sorter: (a, b) => a.activity.code.localeCompare(b.activity.code),
      filterDropdown: ({ setSelectedKeys, selectedKeys, confirm, clearFilters }) => (
        <div style={{ padding: 16 }}>
          <Input
            placeholder="Tìm mã hoạt động..."
            value={selectedKeys[0]}
            onChange={(e) => setSelectedKeys(e.target.value ? [e.target.value] : [])}
            onPressEnter={() => confirm()}
            style={{
              marginBottom: 12,
              display: 'block',
              borderRadius: '8px',
            }}
            prefix={<SearchOutlined style={{ color: '#94a3b8' }} />}
          />
          <Space>
            <Button
              type="primary"
              onClick={() => confirm()}
              size="small"
              style={{
                width: 80,
                borderRadius: '6px',
                background:
                  'linear-gradient(135deg, var(--primary-color) 0%, var(--primary-light) 100%)',
                border: 'none',
              }}
              icon={<SearchOutlined />}
            >
              Tìm
            </Button>
            <Button
              onClick={() => clearFilters && clearFilters()}
              size="small"
              style={{
                width: 80,
                borderRadius: '6px',
                borderColor: '#e2e8f0',
              }}
            >
              Xóa
            </Button>
          </Space>
        </div>
      ),
      onFilter: (value, record) =>
        record.activity.code.toLowerCase().includes((value as string).toLowerCase()),
      render: (code: string) => (
        <span style={{ display: 'inline-flex', maxWidth: '100%' }}>
          <Tag
            color="blue"
            style={{
              fontWeight: '600',
              borderRadius: '8px',
              padding: '4px 12px',
              background: 'linear-gradient(135deg, #dbeafe 0%, #bfdbfe 100%)',
              border: '1px solid #93c5fd',
              color: '#1e40af',
              fontSize: '12px',
              maxWidth: '100%',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap',
            }}
          >
            {code}
          </Tag>
        </span>
      ),
    },
    {
      title: 'Tên hoạt động',
      dataIndex: ['activity', 'name'],
      key: 'activityName',
      width: 200,
      sorter: (a, b) => a.activity.name.localeCompare(b.activity.name),
      filterDropdown: ({ setSelectedKeys, selectedKeys, confirm, clearFilters }) => (
        <div style={{ padding: 16 }}>
          <Input
            placeholder="Tìm tên hoạt động..."
            value={selectedKeys[0]}
            onChange={(e) => setSelectedKeys(e.target.value ? [e.target.value] : [])}
            onPressEnter={() => confirm()}
            style={{
              marginBottom: 12,
              display: 'block',
              borderRadius: '8px',
            }}
            prefix={<SearchOutlined style={{ color: '#94a3b8' }} />}
          />
          <Space>
            <Button
              type="primary"
              onClick={() => confirm()}
              size="small"
              style={{
                width: 80,
                borderRadius: '6px',
                background:
                  'linear-gradient(135deg, var(--primary-color) 0%, var(--primary-light) 100%)',
                border: 'none',
              }}
              icon={<SearchOutlined />}
            >
              Tìm
            </Button>
            <Button
              onClick={() => clearFilters && clearFilters()}
              size="small"
              style={{
                width: 80,
                borderRadius: '6px',
                borderColor: '#e2e8f0',
              }}
            >
              Xóa
            </Button>
          </Space>
        </div>
      ),
      onFilter: (value, record) =>
        record.activity.name.toLowerCase().includes((value as string).toLowerCase()),
    },
    {
      title: 'Mã đoàn viên',
      dataIndex: ['member', 'code'],
      key: 'memberCode',
      width: 120,
      sorter: (a, b) => a.member.code.localeCompare(b.member.code),
    },
    {
      title: 'Họ tên',
      dataIndex: ['member', 'fullName'],
      key: 'memberName',
      width: 180,
      sorter: (a, b) => a.member.fullName.localeCompare(b.member.fullName),
    },
    {
      title: 'Email',
      dataIndex: ['member', 'email'],
      key: 'memberEmail',
      width: 200,
      responsive: ['lg'],
      sorter: (a, b) => a.member.email.localeCompare(b.member.email),
    },
    {
      title: 'Ngày đăng ký',
      dataIndex: 'registeredAt',
      key: 'registeredAt',
      width: 150,
      responsive: ['md'],
      sorter: (a, b) => new Date(a.registeredAt).getTime() - new Date(b.registeredAt).getTime(),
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
    {
      title: 'Duyệt',
      dataIndex: 'approvalStatus',
      key: 'approvalStatus',
      width: 120,
      render: (status: string, record: RegistrationRecord) => {
        if (record.isArchived) {
          return <Tag color="default">Đã lưu trữ</Tag>;
        }
        const statusMap: Record<string, { color: string; text: string }> = {
          pending: { color: 'orange', text: 'Chờ duyệt' },
          approved: { color: 'green', text: 'Đã duyệt' },
          rejected: { color: 'red', text: 'Từ chối' },
        };
        const config = statusMap[status || 'pending'] || statusMap.pending;
        return <Tag color={config.color}>{config.text}</Tag>;
      },
    },
    {
      title: 'Thao tác',
      key: 'action',
      width: 200,
      fixed: 'right' as const,
      render: (_: unknown, record: RegistrationRecord) => (
        <Space size="small">
          <Tooltip title="Xem chi tiết">
            <Button
              type="primary"
              ghost
              size="small"
              icon={<EyeOutlined />}
              onClick={() => handleViewDetail(record)}
              style={{
                borderRadius: '8px',
                borderColor: '#1890ff',
                color: '#1890ff',
                fontWeight: '500',
                width: '32px',
                height: '32px',
                padding: 0,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                transition: 'all 0.3s ease',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.background = '#1890ff';
                e.currentTarget.style.color = 'white';
                e.currentTarget.style.transform = 'translateY(-1px)';
                e.currentTarget.style.boxShadow = '0 4px 12px rgba(24, 144, 255, 0.25)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.background = 'transparent';
                e.currentTarget.style.color = '#1890ff';
                e.currentTarget.style.transform = 'translateY(0)';
                e.currentTarget.style.boxShadow = 'none';
              }}
            />
          </Tooltip>

          <Tooltip title="Chỉnh sửa">
            <Button
              type="primary"
              ghost
              size="small"
              icon={<EditOutlined />}
              onClick={() => handleEdit(record)}
              style={{
                borderRadius: '8px',
                borderColor: '#fa8c16',
                color: '#fa8c16',
                fontWeight: '500',
                width: '32px',
                height: '32px',
                padding: 0,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                transition: 'all 0.3s ease',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.background = '#fa8c16';
                e.currentTarget.style.color = 'white';
                e.currentTarget.style.transform = 'translateY(-1px)';
                e.currentTarget.style.boxShadow = '0 4px 12px rgba(250, 140, 22, 0.25)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.background = 'transparent';
                e.currentTarget.style.color = '#fa8c16';
                e.currentTarget.style.transform = 'translateY(0)';
                e.currentTarget.style.boxShadow = 'none';
              }}
            />
          </Tooltip>
          {canApprove && record.approvalStatus !== 'approved' && (
            <Tooltip title="Duyệt">
              <Popconfirm
                title="Duyệt đăng ký"
                description="Bạn có chắc chắn muốn duyệt đăng ký này?"
                onConfirm={() => handleApprove(record)}
                okText="Duyệt"
                cancelText="Hủy"
                okButtonProps={{
                  style: {
                    background: 'linear-gradient(135deg, #52c41a 0%, #73d13d 100%)',
                    border: 'none',
                    borderRadius: '6px',
                  },
                }}
                cancelButtonProps={{
                  style: {
                    borderRadius: '6px',
                    borderColor: '#e2e8f0',
                  },
                }}
              >
                <Button
                  type="primary"
                  size="small"
                  icon={<CheckOutlined />}
                  style={{
                    borderRadius: '8px',
                    background: 'linear-gradient(135deg, #52c41a 0%, #73d13d 100%)',
                    border: 'none',
                    fontWeight: '500',
                    width: '32px',
                    height: '32px',
                    padding: 0,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    transition: 'all 0.3s ease',
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.transform = 'translateY(-1px)';
                    e.currentTarget.style.boxShadow = '0 4px 12px rgba(82, 196, 26, 0.35)';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.transform = 'translateY(0)';
                    e.currentTarget.style.boxShadow = 'none';
                  }}
                />
              </Popconfirm>
            </Tooltip>
          )}

          {canApprove && record.approvalStatus !== 'rejected' && (
            <Popconfirm
              title="Từ chối đăng ký"
              description="Bạn có chắc chắn muốn từ chối đăng ký này?"
              onConfirm={() => handleReject(record)}
              okText="Từ chối"
              cancelText="Hủy"
              okButtonProps={{
                style: {
                  background: 'linear-gradient(135deg, #dc2626 0%, #ef4444 100%)',
                  border: 'none',
                  borderRadius: '6px',
                },
              }}
              cancelButtonProps={{
                style: {
                  borderRadius: '6px',
                  borderColor: '#e2e8f0',
                },
              }}
            >
              <Tooltip title="Từ chối">
                <Button
                  type="primary"
                  danger
                  size="small"
                  icon={<CloseCircleOutlined />}
                  style={{
                    borderRadius: '8px',
                    background: 'linear-gradient(135deg, #dc2626 0%, #ef4444 100%)',
                    border: 'none',
                    fontWeight: '500',
                    width: '32px',
                    height: '32px',
                    padding: 0,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    transition: 'all 0.3s ease',
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.transform = 'translateY(-1px)';
                    e.currentTarget.style.boxShadow = '0 4px 12px rgba(220, 38, 38, 0.35)';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.transform = 'translateY(0)';
                    e.currentTarget.style.boxShadow = 'none';
                  }}
                />
              </Tooltip>
            </Popconfirm>
          )}

          {record.isArchived ? (
            <Popconfirm
              title="Hủy lưu trữ"
              description="Bạn có chắc chắn muốn hủy lưu trữ đăng ký này?"
              onConfirm={() => handleUnarchive(record)}
              okText="Hủy lưu trữ"
              cancelText="Không"
              okButtonProps={{
                style: {
                  borderRadius: '6px',
                },
              }}
              cancelButtonProps={{
                style: {
                  borderRadius: '6px',
                  borderColor: '#e2e8f0',
                },
              }}
            >
              <Tooltip title="Hủy lưu trữ">
                <Button
                  type="default"
                  size="small"
                  icon={<InboxOutlined />}
                  style={{
                    borderRadius: '8px',
                    fontWeight: '500',
                    width: '32px',
                    height: '32px',
                    padding: 0,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    transition: 'all 0.3s ease',
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.borderColor = 'var(--primary-color)';
                    e.currentTarget.style.color = 'var(--primary-color)';
                    e.currentTarget.style.transform = 'translateY(-1px)';
                    e.currentTarget.style.boxShadow = '0 4px 12px rgba(21, 26, 166, 0.15)';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.borderColor = '#e2e8f0';
                    e.currentTarget.style.color = '#64748b';
                    e.currentTarget.style.transform = 'translateY(0)';
                    e.currentTarget.style.boxShadow = 'none';
                  }}
                />
              </Tooltip>
            </Popconfirm>
          ) : (
            <Popconfirm
              title="Lưu trữ đăng ký"
              description="Bạn có chắc chắn muốn lưu trữ đăng ký này?"
              onConfirm={() => handleArchive(record)}
              okText="Lưu trữ"
              cancelText="Không"
              okButtonProps={{
                style: {
                  borderRadius: '6px',
                },
              }}
              cancelButtonProps={{
                style: {
                  borderRadius: '6px',
                  borderColor: '#e2e8f0',
                },
              }}
            >
              <Tooltip title="Lưu trữ">
                <Button
                  type="default"
                  size="small"
                  icon={<InboxOutlined />}
                  style={{
                    borderRadius: '8px',
                    fontWeight: '500',
                    width: '32px',
                    height: '32px',
                    padding: 0,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    transition: 'all 0.3s ease',
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.borderColor = 'var(--primary-color)';
                    e.currentTarget.style.color = 'var(--primary-color)';
                    e.currentTarget.style.transform = 'translateY(-1px)';
                    e.currentTarget.style.boxShadow = '0 4px 12px rgba(21, 26, 166, 0.15)';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.borderColor = '#e2e8f0';
                    e.currentTarget.style.color = '#64748b';
                    e.currentTarget.style.transform = 'translateY(0)';
                    e.currentTarget.style.boxShadow = 'none';
                  }}
                />
              </Tooltip>
            </Popconfirm>
          )}
        </Space>
      ),
    },
  ];

  return (
    <div
      style={{ backgroundColor: 'var(--background-color)', minHeight: '100vh', padding: '24px' }}
    >
      <Card>
        <div style={{ marginBottom: 16 }}>
          <Row justify="space-between" align="middle" gutter={[16, 16]}>
            <Col xs={24} sm={12} md={8} lg={6}>
              <Search
                placeholder="Tìm kiếm theo tên, mã đoàn viên, email hoặc tên hoạt động..."
                allowClear
                enterButton={
                  <Button
                    type="primary"
                    icon={<SearchOutlined />}
                    style={{
                      background:
                        'linear-gradient(135deg, var(--primary-color) 0%, var(--primary-light) 100%)',
                      border: 'none',
                      borderRadius: '0 8px 8px 0',
                    }}
                  />
                }
                onSearch={handleSearch}
                loading={loading}
                style={{
                  borderRadius: '10px',
                }}
                className="modern-search"
              />
            </Col>
            <Col>
              <Title level={3} style={{ margin: 0, color: 'var(--text-primary)' }}>
                Danh sách đăng ký
              </Title>
            </Col>
            <Col>
              <Space size="middle" wrap>
                <Button
                  icon={<ArrowLeftOutlined />}
                  onClick={() => navigate({ to: '/admin/activity-management' })}
                  style={{
                    borderRadius: '10px',
                    borderColor: '#e2e8f0',
                    color: '#64748b',
                    fontWeight: '500',
                    height: '40px',
                    padding: '0 20px',
                    transition: 'all 0.3s ease',
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.borderColor = 'var(--primary-color)';
                    e.currentTarget.style.color = 'var(--primary-color)';
                    e.currentTarget.style.transform = 'translateY(-1px)';
                    e.currentTarget.style.boxShadow = '0 4px 12px rgba(21, 26, 166, 0.15)';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.borderColor = '#e2e8f0';
                    e.currentTarget.style.color = '#64748b';
                    e.currentTarget.style.transform = 'translateY(0)';
                    e.currentTarget.style.boxShadow = 'none';
                  }}
                >
                  Quay lại
                </Button>
                <Select
                  placeholder="Lọc theo hoạt động"
                  style={{ width: 220 }}
                  allowClear
                  showSearch
                  optionFilterProp="children"
                  onChange={handleActivityFilter}
                  filterOption={(input, option) =>
                    String(option?.label ?? '').toLowerCase().includes(input.toLowerCase())
                  }
                >
                  {activities.map((activity) => (
                    <Select.Option key={activity.id} value={activity.id} label={activity.name}>
                      {activity.code} - {activity.name}
                    </Select.Option>
                  ))}
                </Select>
                <Button
                  icon={<ReloadOutlined />}
                  onClick={fetchRegistrations}
                  loading={loading}
                  style={{
                    borderRadius: '10px',
                    borderColor: '#e2e8f0',
                    color: '#64748b',
                    fontWeight: '500',
                    height: '40px',
                    padding: '0 20px',
                    transition: 'all 0.3s ease',
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.borderColor = 'var(--primary-color)';
                    e.currentTarget.style.color = 'var(--primary-color)';
                    e.currentTarget.style.transform = 'translateY(-1px)';
                    e.currentTarget.style.boxShadow = '0 4px 12px rgba(21, 26, 166, 0.15)';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.borderColor = '#e2e8f0';
                    e.currentTarget.style.color = '#64748b';
                    e.currentTarget.style.transform = 'translateY(0)';
                    e.currentTarget.style.boxShadow = 'none';
                  }}
                >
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
          responsive={true}
          compactOnMobile={true}
        />
      </Card>

      {/* Detail Modal */}
      <Modal
        title="Chi tiết Đăng ký"
        open={detailModalVisible}
        onCancel={() => setDetailModalVisible(false)}
        footer={[
          <Button key="close" onClick={() => setDetailModalVisible(false)}>
            Đóng
          </Button>,
        ]}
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
              <Descriptions.Item label="Số điện thoại">
                {selectedRegistration.member.phoneNumber}
              </Descriptions.Item>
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

      {/* Edit Modal */}
      <Modal
        title="Sửa đăng ký"
        open={editModalVisible}
        onCancel={() => {
          setEditModalVisible(false);
          setEditingRegistration(null);
        }}
        onOk={() => {
          // Handle save
          if (editingRegistration) {
            handleSaveEdit({});
          }
        }}
        okText="Lưu"
        cancelText="Hủy"
        width={600}
      >
        {editingRegistration && (
          <Descriptions column={1} bordered>
            <Descriptions.Item label="Hoạt động">
              <Space>
                <Tag color="blue">{editingRegistration.activity.code}</Tag>
                <span>{editingRegistration.activity.name}</span>
              </Space>
            </Descriptions.Item>
            <Descriptions.Item label="Đoàn viên">
              <Space>
                <UserOutlined />
                <span>
                  {editingRegistration.member.code} - {editingRegistration.member.fullName}
                </span>
              </Space>
            </Descriptions.Item>
            <Descriptions.Item label="Ghi chú">
              <Input.TextArea
                rows={3}
                defaultValue={editingRegistration.notes}
                placeholder="Nhập ghi chú..."
              />
            </Descriptions.Item>
          </Descriptions>
        )}
      </Modal>
    </div>
  );
}





