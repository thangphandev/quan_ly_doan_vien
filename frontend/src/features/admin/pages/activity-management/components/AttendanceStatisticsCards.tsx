import { Card, Row, Col, Statistic } from 'antd';
import { UserOutlined, CheckCircleOutlined, CloseCircleOutlined } from '@ant-design/icons';
import type { ActivityAttendanceStatistics } from '../../../../../app-types/activity';

interface AttendanceStatisticsCardsProps {
  statistics: ActivityAttendanceStatistics;
}

export const AttendanceStatisticsCards = ({ statistics }: AttendanceStatisticsCardsProps) => {
  return (
    <Row gutter={16} style={{ marginBottom: '24px' }}>
      <Col span={6}>
        <Card>
          <Statistic
            title="Tổng đăng ký"
            value={statistics.totalRegistered}
            prefix={<UserOutlined />}
          />
        </Card>
      </Col>
      <Col span={6}>
        <Card>
          <Statistic
            title="Đã điểm danh"
            value={statistics.totalAttended}
            valueStyle={{ color: '#3f8600' }}
            prefix={<CheckCircleOutlined />}
          />
        </Card>
      </Col>
      <Col span={6}>
        <Card>
          <Statistic
            title="Vắng mặt"
            value={statistics.totalAbsent}
            valueStyle={{ color: '#cf1322' }}
            prefix={<CloseCircleOutlined />}
          />
        </Card>
      </Col>
      <Col span={6}>
        <Card>
          <Statistic
            title="Tỷ lệ tham gia"
            value={statistics.attendanceRate}
            suffix="%"
            precision={1}
            valueStyle={{ color: '#1890ff' }}
          />
        </Card>
      </Col>
    </Row>
  );
};
