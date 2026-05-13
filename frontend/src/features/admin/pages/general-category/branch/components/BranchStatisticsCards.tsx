import React from 'react';
import { Card, Col, Row } from 'antd';

interface BranchStatistics {
  totalBranches: number;
  activeBranches: number;
  inactiveBranches: number;
  totalMembers: number;
}

interface BranchStatisticsCardsProps {
  statistics: BranchStatistics;
}

const statisticsConfig = [
  {
    label: 'Tổng chi đoàn',
    key: 'totalBranches' as const,
    gradient: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
    shadow: '0 4px 12px rgba(102, 126, 234, 0.3)',
  },
  {
    label: 'Đang hoạt động',
    key: 'activeBranches' as const,
    gradient: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
    shadow: '0 4px 12px rgba(16, 185, 129, 0.3)',
  },
  {
    label: 'Không hoạt động',
    key: 'inactiveBranches' as const,
    gradient: 'linear-gradient(135deg, #ef4444 0%, #dc2626 100%)',
    shadow: '0 4px 12px rgba(239, 68, 68, 0.3)',
  },
  {
    label: 'Tổng đoàn viên',
    key: 'totalMembers' as const,
    gradient: 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)',
    shadow: '0 4px 12px rgba(245, 158, 11, 0.3)',
  },
];

const BranchStatisticsCards: React.FC<BranchStatisticsCardsProps> = ({ statistics }) => {
  return (
    <Row gutter={16} style={{ marginBottom: 24 }}>
      {statisticsConfig.map((item) => (
        <Col xs={24} sm={12} md={6} key={item.key}>
          <Card
            style={{
              borderRadius: '12px',
              background: item.gradient,
              border: 'none',
              boxShadow: item.shadow,
            }}
          >
            <div style={{ color: 'white' }}>
              <div style={{ fontSize: '14px', opacity: 0.9 }}>{item.label}</div>
              <div style={{ fontSize: '32px', fontWeight: 'bold', marginTop: '8px' }}>
                {statistics[item.key]}
              </div>
            </div>
          </Card>
        </Col>
      ))}
    </Row>
  );
};

export default BranchStatisticsCards;
