// Member List Page - Example Implementation
import { useState, useEffect } from 'react';
import {
  Card,
  Table,
  Button,
  Input,
  Space,
  Tag,
  Popconfirm,
  message,
  Row,
  Col,
  Statistic,
  Select,
  Avatar,
  Modal,
  Form,
  DatePicker,
  Descriptions,
} from 'antd';
import {
  PlusOutlined,
  EditOutlined,
  DeleteOutlined,
  EyeOutlined,
  SearchOutlined,
  ReloadOutlined,
  UserOutlined,
} from '@ant-design/icons';
import { useNavigate } from '@tanstack/react-router';
import dayjs from 'dayjs';
import MemberService from '../../../../services/api/member.service';
import { BranchSelector } from '../../../../components/common/BranchSelector';
import type { YouthUnionMember, MemberStatistics } from '../../../../app-types/youth-union-member';
import type { BasePaginatedResponse } from '../../../../base/models/basePaginated';
import { mapApiMembersToUiMembers } from './mappers';

import { MemberViewModal } from './components/MemberViewModal';
import { MemberEditModal } from './components/MemberEditModal';

const { Search } = Input;

export default function MemberListPage() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [members, setMembers] = useState<YouthUnionMember[]>([]);
  const [statistics, setStatistics] = useState<MemberStatistics | null>(null);
  const [pagination, setPagination] = useState({
    current: 1,
    pageSize: 10,
    total: 0,
  });
  const [searchText, setSearchText] = useState('');
  const [branchFilter, setBranchFilter] = useState<number | undefined>();
  const [statusFilter, setStatusFilter] = useState<string | undefined>();

  // --------- NEW: state cho modal ----------
  const [selectedMember, setSelectedMember] = useState<YouthUnionMember | null>(null);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [form] = Form.useForm();

  useEffect(() => {
    fetchMembers();
    fetchStatistics();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pagination.current, pagination.pageSize, searchText, branchFilter, statusFilter]);

  const fetchMembers = async () => {
    try {
      setLoading(true);
      const response: BasePaginatedResponse<YouthUnionMember> = await MemberService.searchMembers({
        page: pagination.current,
        limit: pagination.pageSize,
        search: searchText,
        branchId: branchFilter,
        status: statusToNumber(statusFilter),
      });

      const mapped = mapApiMembersToUiMembers((response.data.list as unknown[]) || []);
      console.log('raw member[0]:', response.data.list?.[0]);
      console.log('mapped member[0]:', mapped?.[0]);
      setMembers(mapped);

      setPagination((prev) => ({
        ...prev,
        total: response.data.pagination.totalItems,
      }));
    } catch (error) {
      message.error('Không thể tải danh sách đoàn viên');
      console.error('Error fetching members:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchStatistics = async () => {
    try {
      const stats = await MemberService.getMemberStatistics();
      setStatistics(stats);
    } catch (error) {
      console.error('Error fetching statistics:', error);
    }
  };

  const handleDelete = async (id: number) => {
    try {
      await MemberService.delete(id);
      message.success('Xóa đoàn viên thành công');

      // Nếu xóa item cuối cùng của trang hiện tại, quay về trang trước
      const newTotal = pagination.total - 1;
      const maxPage = Math.ceil(newTotal / pagination.pageSize);
      const targetPage = pagination.current > maxPage ? maxPage : pagination.current;

      setPagination((prev) => ({ ...prev, current: targetPage || 1 }));
      fetchMembers();
      fetchStatistics();
    } catch (error) {
      message.error('Không thể xóa đoàn viên');
      console.error('Error deleting member:', error);
    }
  };

  const handleSearch = (value: string) => {
    setSearchText(value);
    setPagination((prev) => ({ ...prev, current: 1 }));
  };

  const handleBranchFilter = (value: number | undefined) => {
    setBranchFilter(value);
    setPagination((prev) => ({ ...prev, current: 1 }));
  };

  const handleStatusFilter = (value: string | undefined) => {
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

  const getStatusColor = (status?: string) => {
    switch (status) {
      case 'active':
        return 'green';
      case 'inactive':
        return 'red';
      case 'graduated':
        return 'blue';
      case 'transferred':
        return 'orange';
      default:
        return 'default';
    }
  };

  const getStatusText = (status?: string) => {
    switch (status) {
      case 'active':
        return 'Hoạt động';
      case 'inactive':
        return 'Không hoạt động';
      case 'graduated':
        return 'Đã tốt nghiệp';
      case 'transferred':
        return 'Đã chuyển';
      default:
        return 'Không xác định';
    }
  };

  const statusToNumber = (status?: string) => {
    if (status === 'inactive') return 0;
    if (status === 'active') return 1;
    if (status === 'graduated') return 2;
    if (status === 'transferred') return 3;
    return undefined;
  };

  // ---------- NEW: hàm mở modal Xem / Sửa + cập nhật ----------
  const openViewModal = (member: YouthUnionMember) => {
    setSelectedMember(member);
    setIsViewModalOpen(true);
  };

  const openEditModal = (member: YouthUnionMember) => {
    setSelectedMember(member);
    form.setFieldsValue({
      code:        member.code,
      fullName:    member.fullName,
      email:       member.email,
      phoneNumber: member.phoneNumber,
      joinDate:    member.joinDate ? dayjs(member.joinDate) : null,
      branchId:    (member.branch as any)?.id ?? member.branchId ?? undefined,
      status:      member.status ?? 'active',
      position:    (member as any).position ?? undefined,
    });
    setIsEditModalOpen(true);
  };

  const handleUpdateMember = async (values: any) => {
    if (!selectedMember) return;
    try {
      await MemberService.update(selectedMember.id, {
        // Chỉ gửi các field cần thiết, không spread toàn bộ selectedMember
        code:        values.code     ?? selectedMember.code,
        fullName:    values.fullName ?? selectedMember.fullName,
        email:       values.email    ?? selectedMember.email    ?? undefined,
        phoneNumber: values.phoneNumber ?? selectedMember.phoneNumber ?? undefined,
        status:      values.status   ?? selectedMember.status,
        position:    values.position ?? undefined,
        branchId:    values.branchId ?? undefined,
        // Dùng format YYYY-MM-DD để tránh timezone shift (-1 ngày)
        joinDate: values.joinDate
          ? dayjs(values.joinDate).format('YYYY-MM-DD')
          : selectedMember.joinDate ?? null,
      });
      message.success('Cập nhật đoàn viên thành công');
      setIsEditModalOpen(false);
      fetchMembers();
    } catch (error) {
      console.error('Error updating member:', error);
      message.error('Không thể cập nhật đoàn viên');
    }
  };


  const columns = [
    {
      title: 'Avatar',
      dataIndex: 'avatar',
      key: 'avatar',
      width: 80,
      render: (avatar: string, record: YouthUnionMember) => (
        <Avatar src={avatar} icon={<UserOutlined />} size={40}>
          {record.fullName?.charAt(0)}
        </Avatar>
      ),
    },
    {
      title: 'Mã ĐV',
      dataIndex: 'code',
      key: 'code',
      width: 100,
    },
    {
      title: 'MSSV',
      dataIndex: 'studentId',
      key: 'studentId',
      width: 110,
      render: (v: string) => v || '-',
    },
    {
      title: 'Họ và tên',
      dataIndex: 'fullName',
      key: 'fullName',
      width: 180,
    },
    {
      title: 'Email',
      dataIndex: 'email',
      key: 'email',
      width: 200,
      render: (v: string) => v || '-',
    },
    {
      title: 'Số điện thoại',
      dataIndex: 'phoneNumber',
      key: 'phoneNumber',
      width: 130,
      render: (v: string) => v || '-',
    },
    {
      title: 'Chi đoàn',
      dataIndex: ['branch', 'name'],
      key: 'branch',
      width: 180,
      render: (name: string) => name || '-',
    },
    {
      title: 'Chức vụ',
      dataIndex: 'position',
      key: 'position',
      width: 130,
      render: (pos: string) => pos || '-',
    },
    {
      title: 'Ngày vào Đoàn',
      dataIndex: 'joinDate',
      key: 'joinDate',
      width: 130,
      render: (date: string) => (date ? new Date(date).toLocaleDateString('vi-VN') : '-'),
    },
    {
      title: 'Trạng thái',
      dataIndex: 'status',
      key: 'status',
      width: 130,
      render: (status: string) => <Tag color={getStatusColor(status)}>{getStatusText(status)}</Tag>,
    },
    {
      title: 'Thao tác',
      key: 'action',
      width: 200,
      align: 'center' as const,
      render: (_: unknown, record: YouthUnionMember) => (
        <Space size="middle">
          {/* Xem → modal chi tiết */}
          <Button
            icon={<EyeOutlined />}
            onClick={() => openViewModal(record)}
            style={{
              width: 36,
              height: 36,
              borderRadius: 8,
              borderColor: '#1677ff',
              color: '#1677ff',
              backgroundColor: '#E6F4FF',
              padding: 0,
            }}
          />

          {/* Sửa → modal cập nhật */}
          <Button
            icon={<EditOutlined />}
            onClick={() => openEditModal(record)}
            style={{
              width: 36,
              height: 36,
              borderRadius: 8,
              borderColor: '#fa8c16',
              color: '#fa8c16',
              backgroundColor: '#FFF7E6',
              padding: 0,
            }}
          />

          {/* Xóa → Popconfirm giống hình 3 */}
          <Popconfirm
            title="Xóa đoàn viên"
            description="Bạn có chắc chắn muốn xóa đoàn viên này?"
            onConfirm={() => handleDelete(record.id)}
            okText="Có"
            cancelText="Không"
            okButtonProps={{ danger: true, type: 'primary' }}
            cancelButtonProps={{ type: 'default' }}
          >
            <Button
              icon={<DeleteOutlined />}
              style={{
                width: 36,
                height: 36,
                borderRadius: 8,
                borderColor: '#ff4d4f',
                backgroundColor: '#ff4d4f',
                color: '#fff',
                padding: 0,
              }}
            />
          </Popconfirm>
        </Space>
      ),
    },
  ];

  return (
    <div style={{ padding: '24px' }}>
      <Card>
        <div style={{ marginBottom: '24px' }}>
          <h2>Quản lý Đoàn viên</h2>
        </div>

        {statistics && (
          <Row gutter={16} style={{ marginBottom: '24px' }}>
            <Col span={6}>
              <Card>
                <Statistic title="Tổng số đoàn viên" value={statistics.totalMembers} />
              </Card>
            </Col>
            <Col span={6}>
              <Card>
                <Statistic
                  title="Đang hoạt động"
                  value={statistics.activeMembers}
                  valueStyle={{ color: '#3f8600' }}
                />
              </Card>
            </Col>
            <Col span={6}>
              <Card>
                <Statistic
                  title="Đã tốt nghiệp"
                  value={statistics.graduatedMembers}
                  valueStyle={{ color: '#1890ff' }}
                />
              </Card>
            </Col>
            <Col span={6}>
              <Card>
                <Statistic
                  title="Không hoạt động"
                  value={statistics.inactiveMembers}
                  valueStyle={{ color: '#cf1322' }}
                />
              </Card>
            </Col>
          </Row>
        )}

        <Space style={{ marginBottom: 16, width: '100%', justifyContent: 'space-between' }}>
          <Space>
            <Search
              placeholder="Tìm kiếm đoàn viên..."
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
              style={{
                width: 300,
                borderRadius: '10px',
              }}
              onSearch={handleSearch}
            />

            <BranchSelector
              placeholder="Lọc theo chi đoàn"
              style={{ width: 200 }}
              allowClear
              onChange={handleBranchFilter}
            />
            <Select
              placeholder="Lọc theo trạng thái"
              style={{ width: 180 }}
              allowClear
              onChange={handleStatusFilter}
            >
              <Select.Option value="active">Hoạt động</Select.Option>
              <Select.Option value="inactive">Không hoạt động</Select.Option>
              <Select.Option value="graduated">Đã tốt nghiệp</Select.Option>
              <Select.Option value="transferred">Đã chuyển</Select.Option>
            </Select>
          </Space>

          <Space>
            <Button icon={<ReloadOutlined />} onClick={fetchMembers}>
              Làm mới
            </Button>

            <Button
              type="primary"
              icon={<PlusOutlined />}
              onClick={() => navigate({ to: '/admin/member-management/create' })}
              style={{
                borderRadius: '10px',
                background:
                  'linear-gradient(135deg, var(--primary-color) 0%, var(--primary-light) 100%)',
                border: 'none',
                fontWeight: '600',
                height: '40px',
                padding: '0 20px',
                boxShadow: '0 4px 12px rgba(21, 26, 166, 0.25)',
                transition: 'all 0.3s ease',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = 'translateY(-2px)';
                e.currentTarget.style.boxShadow = '0 6px 20px rgba(21, 26, 166, 0.35)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = 'translateY(0)';
                e.currentTarget.style.boxShadow = '0 4px 12px rgba(21, 26, 166, 0.25)';
              }}
            >
              Thêm đoàn viên
            </Button>
          </Space>
        </Space>

        <Table
          columns={columns}
          dataSource={members}
          loading={loading}
          rowKey="id"
          pagination={pagination}
          onChange={handleTableChange}
          scroll={{ x: 1600 }}
        />
      </Card>

      <MemberViewModal
        open={isViewModalOpen}
        member={selectedMember}
        onClose={() => setIsViewModalOpen(false)}
        getStatusColor={getStatusColor}
        getStatusText={getStatusText}
      />

      <MemberEditModal
        open={isEditModalOpen}
        member={selectedMember}
        form={form}
        onClose={() => setIsEditModalOpen(false)}
        onSubmit={handleUpdateMember}
      />
    </div>
  );
}

