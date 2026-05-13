import { Modal, Space, Col, Row } from 'antd';
import React from 'react';
import type { Cohort } from '../../../../../app-types/general-category/cohort';
import { InfoCircleOutlined } from '@ant-design/icons';
import './ViewCohortModal.scss';
import {
  CohortHeaderCard,
  CohortBasicInfoCard,
  CohortSystemInfoCard,
  CohortTimelineCard,
} from './components/CohortDetailCards';

interface ViewCohortModalProps {
  visible: boolean;
  onCancel: () => void;
  cohort: Cohort | null;
}

const ViewCohortModal: React.FC<ViewCohortModalProps> = ({ visible, onCancel, cohort }) => {
  if (!cohort) return null;

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('vi-VN', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const calculateDuration = () => {
    const duration = cohort.end_year - cohort.start_year;
    return duration > 0 ? `${duration} năm` : 'Chưa xác định';
  };

  const getStatusColor = () => {
    const currentYear = new Date().getFullYear();
    if (currentYear < cohort.start_year) return 'blue';
    if (currentYear >= cohort.start_year && currentYear <= cohort.end_year) return 'green';
    return 'red';
  };

  const getStatusText = () => {
    const currentYear = new Date().getFullYear();
    if (currentYear < cohort.start_year) return 'Sắp bắt đầu';
    if (currentYear >= cohort.start_year && currentYear <= cohort.end_year) return 'Đang diễn ra';
    return 'Đã kết thúc';
  };

  return (
    <Modal
      title={
        <Space align="center" size="middle">
          <InfoCircleOutlined style={{ color: '#1890ff', fontSize: '20px' }} />
          <span style={{ fontSize: '18px', fontWeight: 600 }}>Chi tiết khóa học</span>
        </Space>
      }
      open={visible}
      onCancel={onCancel}
      footer={null}
      width={900}
      centered
      className="view-cohort-modal"
      styles={{
        body: { padding: '32px', backgroundColor: '#f8f9fa' },
        header: {
          paddingBottom: '20px',
          borderBottom: '2px solid #e8e8e8',
          backgroundColor: '#ffffff',
        },
      }}
    >
      <div className="cohort-details">
        <CohortHeaderCard
          cohort={cohort}
          calculateDuration={calculateDuration}
          getStatusColor={getStatusColor}
          getStatusText={getStatusText}
        />

        <Row gutter={[24, 24]}>
          <Col xs={24} lg={12}>
            <CohortBasicInfoCard
              cohort={cohort}
              calculateDuration={calculateDuration}
              getStatusColor={getStatusColor}
              getStatusText={getStatusText}
            />
          </Col>

          <Col xs={24} lg={12}>
            <CohortSystemInfoCard
              cohort={cohort}
              calculateDuration={calculateDuration}
              getStatusColor={getStatusColor}
              getStatusText={getStatusText}
              formatDate={formatDate}
            />
          </Col>
        </Row>

        <CohortTimelineCard
          cohort={cohort}
          calculateDuration={calculateDuration}
          getStatusColor={getStatusColor}
          getStatusText={getStatusText}
        />
      </div>
    </Modal>
  );
};

export default ViewCohortModal;
