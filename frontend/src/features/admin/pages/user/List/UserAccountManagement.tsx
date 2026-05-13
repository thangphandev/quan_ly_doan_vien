// src/pages/user-account/UserAccountManagement.tsx
import React, { useState, useEffect, useCallback } from 'react';
import {
  Button,
  Card,
  Col,
  Input,
  message,
  Popconfirm,
  Row,
  Space,
  Tag,
  Tooltip,
  Typography,
} from 'antd';
import {
  LockOutlined,
  PlusOutlined,
  ReloadOutlined,
  SearchOutlined,
  UnlockOutlined,
} from '@ant-design/icons';
import type { ColumnsType, TablePaginationConfig } from 'antd/es/table';
import { BaseAntTable } from '../../../../../components/tables/BaseAntTable';
import { UserAccount } from './types';
import ResetPasswordModal from './ResetPasswordModal';
import CreateUserModal from './CreateUserModal';
import MemberService from '../../../../../services/api/member.service';
import { mapMembersToUserAccounts, mapUserStatusToMemberStatus } from './mappers';

const { Title } = Typography;
const { Search } = Input;

const UserAccountManagement: React.FC = () => {
  const [users, setUsers] = useState<UserAccount[]>([]);
  const [loading, setLoading] = useState(false);
  const [pagination, setPagination] = useState({
    current: 1,
    pageSize: 10,
    total: 0,
  });
  const [searchText, setSearchText] = useState('');
  const [selectedRowKeys, setSelectedRowKeys] = useState<React.Key[]>([]);

  // Modal states
  const [createModalVisible, setCreateModalVisible] = useState(false);
  const [resetPasswordModalVisible, setResetPasswordModalVisible] = useState(false);
  const [selectedUser, setSelectedUser] = useState<UserAccount | null>(null);

  const fetchUsers = useCallback(async (page = 1, limit = 10, search = '') => {
    try {
      setLoading(true);

      const response = await MemberService.searchMembers({
        page,
        limit,
        search: search.trim(),
      });

      // Hỗ trợ nhiều shape response từ BE
      const list = response?.data?.list ?? [];
      const paging = response?.data?.pagination;

      const mappedUsers = mapMembersToUserAccounts(list);
      setUsers(mappedUsers);

      setPagination({
        current: Number(paging?.currentPage ?? page),
        pageSize: Number(paging?.itemsPerPage ?? limit),
        total: Number(paging?.totalItems ?? 0),
      });
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : 'Lỗi khi tải dữ liệu';
      message.error(errorMessage);
      console.error('Error fetching users:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  const handleSearch = useCallback(
    (value: string) => {
      setSearchText(value);
      fetchUsers(1, pagination.pageSize, value);
    },
    [fetchUsers, pagination.pageSize],
  );

  const handleTableChange = (paginationInfo: TablePaginationConfig) => {
    const current = paginationInfo.current ?? 1;
    const pageSize = paginationInfo.pageSize ?? 10;
    fetchUsers(current, pageSize, searchText);
  };

  const handleResetPassword = (record: UserAccount) => {
    setSelectedUser(record);
    setResetPasswordModalVisible(true);
  };

  const handleConfirmToggleStatus = async (record: UserAccount) => {
    try {
      setLoading(true);

      const nextUiStatus = record.status === 'active' ? 'locked' : 'active';
      await MemberService.updateStatus(record.id, {
        status: mapUserStatusToMemberStatus(nextUiStatus),
      });

      message.success(
        nextUiStatus === 'locked' ? 'Đã khóa tài khoản thành công' : 'Đã mở khóa tài khoản thành công',
      );

      await fetchUsers(pagination.current, pagination.pageSize, searchText);
    } catch (error) {
      console.error('Error toggling user status:', error);
      message.error('Không thể cập nhật trạng thái tài khoản');
    } finally {
      setLoading(false);
    }
  };

  const rowSelection = {
    selectedRowKeys,
    onChange: (newSelectedRowKeys: React.Key[]) => {
      setSelectedRowKeys(newSelectedRowKeys);
    },
  };

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  const columns: ColumnsType<UserAccount> = [
    {
      title: 'Họ tên',
      dataIndex: 'fullName',
      key: 'fullName',
      width: 200,
      render: (text: string) => <span className="font-medium">{text}</span>,
    },
    {
      title: 'Email',
      dataIndex: 'email',
      key: 'email',
      width: 220,
    },
    {
      title: 'Số điện thoại',
      dataIndex: 'studentCode',
      key: 'studentCode',
      width: 150,
      render: (text: string) => text || '-',
    },
    {
      title: 'Chi đoàn',
      dataIndex: 'branch',
      key: 'branch',
      width: 180,
      render: (text: string) => text || '-',
    },
    {
      title: 'Trạng thái',
      dataIndex: 'status',
      key: 'status',
      width: 140,
      render: (status: string) => (
        <Tag color={status === 'active' ? 'success' : 'error'}>
          {status === 'active' ? 'Đang hoạt động' : 'Đã khóa'}
        </Tag>
      ),
    },
    {
      title: 'Thao tác',
      key: 'action',
      fixed: 'right',
      width: 180,
      render: (_: unknown, record: UserAccount) => (
        <Space size="small">
          <Tooltip title="Đặt lại mật khẩu">
            <Button
              type="link"
              size="small"
              icon={<LockOutlined />}
              onClick={() => handleResetPassword(record)}
            >
              Reset MK
            </Button>
          </Tooltip>

          <Tooltip title={record.status === 'active' ? 'Khóa tài khoản' : 'Mở khóa tài khoản'}>
            <Popconfirm
              title={`Bạn có chắc muốn ${
                record.status === 'active' ? 'khóa' : 'mở khóa'
              } tài khoản này?`}
              onConfirm={() => handleConfirmToggleStatus(record)}
              okText="Đồng ý"
              cancelText="Hủy"
            >
              <Button
                type="link"
                size="small"
                danger={record.status === 'active'}
                icon={record.status === 'active' ? <LockOutlined /> : <UnlockOutlined />}
              >
                {record.status === 'active' ? 'Khóa' : 'Mở khóa'}
              </Button>
            </Popconfirm>
          </Tooltip>
        </Space>
      ),
    },
  ];

  return (
    <div style={{ padding: '24px' }}>
      <Row gutter={[16, 16]}>
        <Col span={24}>
          <Card>
            <Space direction="vertical" size="large" style={{ width: '100%' }}>
              <Row justify="space-between" align="middle">
                <Col>
                  <Title level={3} style={{ margin: 0 }}>
                    Tài khoản người dùng
                  </Title>
                  <p style={{ margin: '8px 0 0', color: '#666' }}>
                    Quản lý tài khoản và trạng thái truy cập hệ thống
                  </p>
                </Col>
                <Col>
                  <Space>
                    <Tooltip title="Làm mới">
                      <Button icon={<ReloadOutlined />} onClick={() => fetchUsers()}>
                        Làm mới
                      </Button>
                    </Tooltip>

                    <Button
                      type="primary"
                      icon={<PlusOutlined />}
                      onClick={() => setCreateModalVisible(true)}
                    >
                      Thêm tài khoản
                    </Button>
                  </Space>
                </Col>
              </Row>

              <Row>
                <Col span={24}>
                  <Search
                    placeholder="Tìm kiếm theo họ tên, email, số điện thoại..."
                    allowClear
                    enterButton={<Button type="primary" icon={<SearchOutlined />} />}
                    size="large"
                    onSearch={handleSearch}
                    style={{ maxWidth: 500 }}
                  />
                </Col>
              </Row>

              <BaseAntTable
                columns={columns}
                data={users}
                loading={loading}
                rowKey="id"
                pagination={{
                  current: pagination.current,
                  pageSize: pagination.pageSize,
                  total: pagination.total,
                  showSizeChanger: true,
                  showTotal: (total) => `Tổng số ${total} tài khoản`,
                }}
                onChange={handleTableChange}
                rowSelection={rowSelection}
                scroll={{ x: 1200 }}
              />
            </Space>
          </Card>
        </Col>
      </Row>

      {createModalVisible && (
        <CreateUserModal
          onClose={() => {
            setCreateModalVisible(false);
          }}
          onSuccess={() => {
            setCreateModalVisible(false);
            fetchUsers(pagination.current, pagination.pageSize, searchText);
          }}
        />
      )}

      {resetPasswordModalVisible && selectedUser && (
        <ResetPasswordModal
          user={selectedUser}
          onClose={() => {
            setResetPasswordModalVisible(false);
            setSelectedUser(null);
          }}
        />
      )}
    </div>
  );
};

export default UserAccountManagement;
