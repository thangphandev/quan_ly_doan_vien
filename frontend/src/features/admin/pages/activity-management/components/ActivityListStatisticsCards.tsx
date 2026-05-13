import { Card, Row, Col, Statistic } from 'antd';
import type { ActivityStatistics } from '../../../../../app-types/activity';

interface ActivityListStatisticsCardsProps {
  statistics: ActivityStatistics;
}

export const ActivityListStatisticsCards = ({ statistics }: ActivityListStatisticsCardsProps) => {
  return (
    <Row gutter={16} style={{ marginBottom: '24px' }}>
      <Col span={6}>
        <Card>
          <Statistic title="Tổng số hoạt động" value={statistics.totalActivities} />
        </Card>
      </Col>
      <Col span={6}>
        <Card>
          <Statistic
            title="Đang diễn ra"
            value={statistics.ongoingActivities}
            valueStyle={{ color: '#3f8600' }}
          />
        </Card>
      </Col>
      <Col span={6}>
        <Card>
          <Statistic
            title="Đã hoàn thành"
            value={statistics.completedActivities}
            valueStyle={{ color: '#1890ff' }}
          />
        </Card>
      </Col>
      <Col span={6}>
        <Card>
          <Statistic title="Tổng lượt tham gia" value={statistics.totalParticipants} />
        </Card>
      </Col>
    </Row>
  );
};
