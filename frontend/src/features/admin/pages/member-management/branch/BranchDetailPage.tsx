// Branch Detail Page
import { useState, useEffect } from 'react';
import { Card, Descriptions, Button, Table, Space, Tag, Spin, message, Row, Col, Typography, Select } from 'antd';
import { ArrowLeftOutlined, TeamOutlined } from '@ant-design/icons';
import { useNavigate, useParams } from '@tanstack/react-router';
import BranchService from '../../../../../services/api/branch.service';
import type { YouthUnionBranch } from '../../../../../app-types/youth-union-branch';
import type { YouthUnionMember } from '../../../../../app-types/youth-union-member';
import dayjs from 'dayjs';

const { Title } = Typography;

export default function BranchDetailPage() {
  const navigate = useNavigate();
  const { id } = useParams({ strict: false });
  
  const [loading, setLoading] = useState(true);
  const [branch, setBranch] = useState<YouthUnionBranch | null>(null);
  const [members, setMembers] = useState<YouthUnionMember[]>([]);
  const [memberPagination, setMemberPagination] = useState({
    current: 1,
    pageSize: 10,
    total: 0,
  });

  useEffect(() => {
    if (id) {
      fetchData(Number(id), 1, 10);
    }
  }, [id]);

  const fetchData = async (branchId: number, page: number, limit: number) => {
    try {
      setLoading(true);
      const [branchData, membersData] = await Promise.all([
        BranchService.getById(branchId),
        BranchService.getMembersByBranch(branchId, { page, limit }),
      ]);
      setBranch(branchData);
      setMembers(membersData.data?.list || []);
      setMemberPagination({
        current: membersData.data?.pagination?.currentPage || page,
        pageSize: membersData.data?.pagination?.itemsPerPage || limit,
        total: membersData.data?.pagination?.totalItems || 0,
      });
    } catch (error) {
      message.error('Không thể tải thông tin chi tiết chi đoàn');
      console.error('Error fetching branch details:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleTableChange = (pagination: any) => {
    if (id) {
      fetchData(Number(id), pagination.current, pagination.pageSize);
    }
  };

  const handleAssignRole = async (memberId: number, role: string) => {
    try {
      if (!id) return;
      await BranchService.assignBranchRole(Number(id), memberId, role);
      message.success(`Bổ nhiệm ${role} thành công`);
      fetchData(Number(id), memberPagination.current, memberPagination.pageSize);
    } catch (error: any) {
      message.error(error?.response?.data?.message || 'Không thể bổ nhiệm chức vụ');
    }
  };

  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: '100px 0' }}>
        <Spin size="large" tip="Đang tải thông tin chi đoàn..." />
      </div>
    );
  }

  if (!branch) {
    return (
      <div style={{ padding: '24px', textAlign: 'center' }}>
        Không tìm thấy thông tin chi đoàn.
        <br /><br />
        <Button onClick={() => navigate({ to: '/admin/branch' })}>Quay lại</Button>
      </div>
    );
  }

  const columns = [
    {
      title: 'Mã SV / MSSV',
      dataIndex: 'student_code',
      key: 'code',
      render: (code: string, record: any) => <Tag color="blue">{record.student_code || record.studentId || record.code || 'N/A'}</Tag>,
    },
    {
      title: 'Họ và tên',
      dataIndex: 'full_name',
      key: 'fullName',
      render: (text: string, record: any) => <strong style={{ color: '#1e293b' }}>{text || record.fullName || record.user_name || 'N/A'}</strong>,
    },
    {
      title: 'Email',
      dataIndex: 'email',
      key: 'email',
      render: (text: string) => text || '-',
    },
    {
      title: 'Số điện thoại',
      dataIndex: 'phone_number',
      key: 'phone',
      render: (text: string, record: any) => text || record.phone || '-',
    },
    {
      title: 'Chức vụ',
      dataIndex: 'position',
      key: 'position',
      render: (pos: string) => <Tag color="purple">{pos || 'Đoàn viên'}</Tag>,
    },
    {
      title: 'Trạng thái',
      dataIndex: 'status',
      key: 'status',
      render: (status: any) => {
        const isActive = status === 'active' || status === 1 || status === '1';
        return (
          <Tag color={isActive ? 'green' : 'red'}>
            {isActive ? 'Hoạt động' : 'Không hoạt động'}
          </Tag>
        );
      },
    },
    {
      title: 'Phân công',
      key: 'action',
      render: (_: any, record: any) => (
        <Select
          value={record.position || 'Đoàn viên'}
          style={{ width: 130 }}
          onChange={(val) => handleAssignRole(record.id, val)}
          options={[
            { value: 'Bí thư', label: 'Bí thư' },
            { value: 'Phó Bí thư', label: 'Phó Bí thư' },
            { value: 'Ủy viên', label: 'Ủy viên' },
            { value: 'Đoàn viên', label: 'Đoàn viên' },
          ]}
        />
      ),
    },
  ];

  return (
    <div style={{ padding: '24px', backgroundColor: 'var(--background-color)', minHeight: '100vh' }}>
      <div style={{ marginBottom: '24px' }}>
        <Button
          icon={<ArrowLeftOutlined />}
          onClick={() => navigate({ to: '/admin/branch' })}
          style={{ borderRadius: 8 }}
        >
          Quay lại danh sách
        </Button>
      </div>

      <Row gutter={[24, 24]}>
        {/* Branch Info */}
        <Col xs={24} lg={8}>
          <Card
            title={
              <Space>
                <TeamOutlined style={{ color: 'var(--primary-color)' }} />
                <span>Thông tin Chi đoàn</span>
              </Space>
            }
            style={{ borderRadius: 12, boxShadow: '0 4px 12px rgba(0,0,0,0.05)' }}
          >
            <Descriptions column={1} layout="vertical" bordered size="small"
              labelStyle={{ fontWeight: 600, color: '#64748b', width: '120px' }}
            >
              <Descriptions.Item label="Mã chi đoàn">
                <Tag color="geekblue" style={{ fontWeight: 600 }}>{branch.code}</Tag>
              </Descriptions.Item>
              <Descriptions.Item label="Tên chi đoàn">
                <strong style={{ fontSize: '16px', color: '#0f172a' }}>{branch.name}</strong>
              </Descriptions.Item>
              <Descriptions.Item label="Ngày thành lập">
                {branch.establishedDate ? dayjs(branch.establishedDate).format('DD/MM/YYYY') : '-'}
              </Descriptions.Item>
              <Descriptions.Item label="Mô tả">
                {branch.description || <span style={{ color: '#94a3b8' }}>Không có mô tả</span>}
              </Descriptions.Item>
              <Descriptions.Item label="Trạng thái">
                <Tag color={branch.status === 'active' ? 'green' : 'red'}>
                  {branch.status === 'active' ? 'Hoạt động' : 'Không hoạt động'}
                </Tag>
              </Descriptions.Item>
            </Descriptions>
          </Card>
        </Col>

        {/* Member List */}
        <Col xs={24} lg={16}>
          <Card
            title={
              <Row justify="space-between" align="middle">
                <Col>
                  <Space>
                    <Title level={5} style={{ margin: 0 }}>Danh sách Đoàn viên</Title>
                    <Tag color="cyan">Tổng: {memberPagination.total}</Tag>
                  </Space>
                </Col>
              </Row>
            }
            style={{ borderRadius: 12, boxShadow: '0 4px 12px rgba(0,0,0,0.05)' }}
          >
            <Table
              columns={columns}
              dataSource={members}
              rowKey="id"
              pagination={{
                current: memberPagination.current,
                pageSize: memberPagination.pageSize,
                total: memberPagination.total,
                showSizeChanger: true,
                showTotal: (total, range) => `${range[0]}-${range[1]} của ${total} đoàn viên`,
              }}
              onChange={handleTableChange}
              scroll={{ x: 800 }}
              size="middle"
            />
          </Card>
        </Col>
      </Row>
    </div>
  );
}
