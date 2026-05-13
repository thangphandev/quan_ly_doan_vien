import { Space, Button, Tooltip, Tag, Popconfirm } from 'antd';
import {
  EditOutlined,
  DeleteOutlined,
  EyeOutlined,
  UsergroupAddOutlined,
  CheckCircleOutlined,
} from '@ant-design/icons';
import { useNavigate } from '@tanstack/react-router';
import { ActivityStatusBadge } from '../../../../../components/common/ActivityStatusBadge';
import type { Activity, ActivityStatus } from '../../../../../app-types/activity';
import dayjs from 'dayjs';

interface UseActivityListColumnsProps {
  handleDelete: (id: number) => void;
}

export const useActivityListColumns = ({ handleDelete }: UseActivityListColumnsProps) => {
  const navigate = useNavigate();

  return [
    {
      title: 'Mã hoạt động',
      dataIndex: 'code',
      key: 'code',
      width: 120,
    },
    {
      title: 'Tên hoạt động',
      dataIndex: 'name',
      key: 'name',
      width: 250,
    },
    {
      title: 'Loại hoạt động',
      dataIndex: 'activityType',
      key: 'activityType',
      width: 130,
      render: (type: string) => {
        const typeMap: Record<string, string> = {
          'tinh-nguyen': 'Tình nguyện',
          'hoc-tap': 'Học tập',
          'the-thao': 'Thể thao',
          'van-hoa': 'Văn hóa',
          'thi-dua': 'Thi đua',
          khac: 'Khác',
        };
        return <Tag>{typeMap[type] || type}</Tag>;
      },
    },
    {
      title: 'Thời gian bắt đầu',
      dataIndex: 'startDate',
      key: 'startDate',
      width: 150,
      render: (date: string) => (date ? dayjs(date).format('DD/MM/YYYY HH:mm') : '-'),
    },
    {
      title: 'Địa điểm',
      dataIndex: 'location',
      key: 'location',
      width: 150,
    },
    {
      title: 'Số người tham gia',
      key: 'participants',
      width: 130,
      render: (_: unknown, record: Activity) => <span>{record.currentParticipants ?? 0}</span>,
    },
    {
      title: 'Điểm CTXH',
      key: 'ctxhPoint',
      width: 110,
      render: (_: unknown, record: Activity) => <span>{record.ctxhPoint ?? 0}</span>
    },
    {
      title: 'Trạng thái',
      dataIndex: 'status',
      key: 'status',
      width: 130,
      render: (status: ActivityStatus) => <ActivityStatusBadge status={status} />,
    },
    {
      title: 'Thao tác',
      key: 'action',
      width: 180,
      fixed: 'right' as const,
      render: (_: unknown, record: Activity) => (
        <Space size="small">
          <Tooltip title="Xem chi tiết">
            <Button
              type="primary"
              ghost
              size="small"
              icon={<EyeOutlined />}
              onClick={() => navigate({ to: `/admin/activity-management/${record.id}` })}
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
              onClick={() => navigate({ to: `/admin/activity-management/${record.id}/edit` })}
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

          <Tooltip title="Quản lý đăng ký">
            <Button
              type="primary"
              ghost
              size="small"
              icon={<UsergroupAddOutlined />}
              onClick={() =>
                navigate({ to: `/admin/activity-management/${record.id}/registration` })
              }
              style={{
                borderRadius: '8px',
                borderColor: '#10b981',
                color: '#10b981',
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
                e.currentTarget.style.background = '#10b981';
                e.currentTarget.style.color = 'white';
                e.currentTarget.style.transform = 'translateY(-1px)';
                e.currentTarget.style.boxShadow = '0 4px 12px rgba(16, 185, 129, 0.25)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.background = 'transparent';
                e.currentTarget.style.color = '#10b981';
                e.currentTarget.style.transform = 'translateY(0)';
                e.currentTarget.style.boxShadow = 'none';
              }}
            />
          </Tooltip>

          <Tooltip title="Quản lý điểm danh">
            <Button
              type="primary"
              ghost
              size="small"
              icon={<CheckCircleOutlined />}
              onClick={() =>
                navigate({ to: `/admin/activity-management/${record.id}/attendance` })
              }
              style={{
                borderRadius: '8px',
                borderColor: '#3b82f6',
                color: '#3b82f6',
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
                e.currentTarget.style.background = '#3b82f6';
                e.currentTarget.style.color = 'white';
                e.currentTarget.style.transform = 'translateY(-1px)';
                e.currentTarget.style.boxShadow = '0 4px 12px rgba(59, 130, 246, 0.25)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.background = 'transparent';
                e.currentTarget.style.color = '#3b82f6';
                e.currentTarget.style.transform = 'translateY(0)';
                e.currentTarget.style.boxShadow = 'none';
              }}
            />
          </Tooltip>

          <Popconfirm
            title="Xóa hoạt động"
            description="Bạn có chắc chắn muốn xóa hoạt động này?"
            onConfirm={() => handleDelete(record.id)}
            okText="Có"
            cancelText="Không"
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
            <Tooltip title="Xóa">
              <Button
                type="primary"
                danger
                size="small"
                icon={<DeleteOutlined />}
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
        </Space>
      ),
    },
  ];
};
