import { Space, Button, Select, Avatar } from 'antd';
import { LoginOutlined, LogoutOutlined, UserOutlined } from '@ant-design/icons';
import { AttendanceStatusBadge } from '../../../../../components/common/AttendanceStatusBadge';
import type { ActivityParticipant } from '../../../../../app-types/activity';
import dayjs from 'dayjs';

interface UseActivityAttendanceColumnsProps {
  handleCheckIn: (memberId: number) => void;
  handleCheckOut: (memberId: number) => void;
  handleUpdateAttendanceStatus: (
    memberId: number,
    status: 'attended' | 'absent' | 'late'
  ) => void;
}

export const useActivityAttendanceColumns = ({
  handleCheckIn,
  handleCheckOut,
  handleUpdateAttendanceStatus,
}: UseActivityAttendanceColumnsProps) => {
  return [
    {
      title: 'Avatar',
      dataIndex: 'avatar',
      key: 'avatar',
      width: 60,
      render: (_: string, record: ActivityParticipant) => (
        <Avatar icon={<UserOutlined />} size={40}>
          {record.member?.fullName?.charAt(0)}
        </Avatar>
      ),
    },
    {
      title: 'Mã ĐV',
      dataIndex: ['member', 'code'],
      key: 'memberCode',
      width: 100,
    },
    {
      title: 'Họ và tên',
      dataIndex: ['member', 'fullName'],
      key: 'fullName',
      width: 200,
    },
    {
      title: 'Email',
      dataIndex: ['member', 'email'],
      key: 'email',
      width: 200,
    },
    {
      title: 'Trạng thái',
      dataIndex: 'attendanceStatus',
      key: 'attendanceStatus',
      width: 130,
      render: (status: 'registered' | 'attended' | 'absent' | 'late') => (
        <AttendanceStatusBadge status={status} />
      ),
    },
    {
      title: 'Thời gian đăng ký',
      dataIndex: 'registeredAt',
      key: 'registeredAt',
      width: 150,
      render: (date: string) => (date ? dayjs(date).format('DD/MM/YYYY HH:mm') : '-'),
    },
    {
      title: 'Check-in',
      dataIndex: 'checkInTime',
      key: 'checkInTime',
      width: 150,
      render: (date: string) => (date ? dayjs(date).format('DD/MM/YYYY HH:mm') : '-'),
    },
    {
      title: 'Check-out',
      dataIndex: 'checkOutTime',
      key: 'checkOutTime',
      width: 150,
      render: (date: string) => (date ? dayjs(date).format('DD/MM/YYYY HH:mm') : '-'),
    },
    {
      title: 'Thao tác',
      key: 'action',
      width: 300,
      fixed: 'right' as const,
      render: (_: unknown, record: ActivityParticipant) => {
        const canCheckIn = record.attendanceStatus === 'registered';
        const canCheckOut = record.attendanceStatus === 'attended';

        return (
          <Space size="small" wrap>
            <Button
              type="primary"
              size="small"
              icon={<LoginOutlined />}
              disabled={!canCheckIn}
              onClick={() => handleCheckIn(record.memberId)}
            >
              Check-in
            </Button>
            <Button
              size="small"
              icon={<LogoutOutlined />}
              disabled={!canCheckOut}
              onClick={() => handleCheckOut(record.memberId)}
            >
              Check-out
            </Button>
            <Select
              size="small"
              style={{ width: 120 }}
              value={record.attendanceStatus === 'registered' ? undefined : record.attendanceStatus}
              placeholder="Chọn trạng thái"
              onChange={(value: 'attended' | 'absent' | 'late') =>
                handleUpdateAttendanceStatus(record.memberId, value)
              }
            >
              <Select.Option value="attended">Có mặt</Select.Option>
              <Select.Option value="absent">Vắng</Select.Option>
              <Select.Option value="late">Trễ</Select.Option>
            </Select>
          </Space>
        );
      },
    },
  ];
};
