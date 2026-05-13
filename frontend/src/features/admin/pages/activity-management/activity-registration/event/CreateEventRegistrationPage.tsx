import { useState } from 'react';
import { Button, Card, Divider, Form, Space, Typography, message } from 'antd';
import { CheckCircleOutlined } from '@ant-design/icons';
import { useNavigate } from '@tanstack/react-router';
import Step1BasicInfo from './steps/Step1BasicInfo';
import Step2LocationOrganizers from './steps/Step2LocationOrganizers';
import Step3Attachments from './steps/Step3Attachments';
import Step4Configuration from './steps/Step4Configuration';
import ActivityService from '../../../../../../services/api/activity.service';
import type { EventFormValues } from '../../../activity/event/types';

const { Title, Text } = Typography;

export default function CreateEventRegistrationPage() {
  const [form] = Form.useForm<EventFormValues>();
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async () => {
    try {
      await form.validateFields();
      setLoading(true);

      const values = form.getFieldsValue(true) as any;
      const start = values.timeRange?.[0];
      const end = values.timeRange?.[1];

      const result = await ActivityService.create({
        code: `EVENT-${Date.now()}`,
        name: values.name?.trim(),
        description: values.description?.trim() || '',
        activityType: values.type || 'van-hoa',
        startDate: start?.toISOString ? start.toISOString() : String(start || ''),
        endDate: end?.toISOString ? end.toISOString() : String(end || ''),
        location: values.location?.trim() || '',
        maxParticipants: values.expectedParticipants ? Number(values.expectedParticipants) : undefined,
        status: 'planned',
        organizer: values.organizer || undefined,
        ctxhPoint: Number(values.ctxhPoint || 0),
      });

      const activityId = (result as any)?.data?.id ?? (result as any)?.id ?? (result as any)?.activityId;
      if (!activityId) {
        message.error('Đã tạo phiếu nhưng không lấy được activityId để sinh QR');
        return;
      }

      message.success('Tạo phiếu đăng ký sự kiện thành công');
      navigate({ to: `/admin/activity-management/registration/qr?activityId=${activityId}` });
    } catch (error: any) {
      message.error(error?.response?.data?.message || error?.message || 'Không thể tạo phiếu đăng ký');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ padding: 24, backgroundColor: 'var(--background-color)', minHeight: '100vh' }}>
      <Card>
        <Title level={3} style={{ marginBottom: 4 }}>
          Tạo phiếu đăng ký sự kiện
        </Title>
        <Text type="secondary">Nhập toàn bộ thông tin trên một trang.</Text>

        <Form form={form} layout="vertical" initialValues={{ isRequiredCheckin: true, ctxhPoint: 0, type: 'van-hoa' }}>
          <div style={{ marginTop: 24 }}>
            <Step1BasicInfo form={form} />
            <Divider />
            <Step2LocationOrganizers form={form} />
            <Divider />
            <Step3Attachments form={form} />
            <Divider />
            <Step4Configuration form={form} />
          </div>
        </Form>

        <Space style={{ marginTop: 8 }}>
          <Button onClick={() => navigate({ to: '/admin/activity-management' })}>Hủy</Button>
          <Button type="primary" loading={loading} icon={<CheckCircleOutlined />} onClick={handleSubmit}>
            Lưu phiếu đăng ký
          </Button>
        </Space>
      </Card>
    </div>
  );
}

