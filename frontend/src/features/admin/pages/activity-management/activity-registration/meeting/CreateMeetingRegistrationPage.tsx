import { useState } from 'react';
import { Button, Card, Divider, Form, Space, message } from 'antd';
import { CheckCircleOutlined } from '@ant-design/icons';
import { useNavigate } from '@tanstack/react-router';
import Step1BasicInfo from './steps/Step1BasicInfo';
import Step2LocationOrganizers from './steps/Step2LocationOrganizers';
import Step3Target from './steps/Step2Target';
import Step4Agenda from './steps/Step3Agenda';
import Step5Attachments from './steps/Step4Attachments';
import ActivityService from '../../../../../../services/api/activity.service';
import type { MeetingFormValues } from '../../../activity/meeting/types';

export default function CreateMeetingRegistrationPage() {
  const [form] = Form.useForm<MeetingFormValues>();
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async () => {
    try {
      await form.validateFields();
      setLoading(true);

      const values = form.getFieldsValue(true) as any;
      const dateValue: any = values.dateTime;
      const startDate = dateValue?.toDate ? dateValue.toDate().toISOString() : new Date(dateValue).toISOString();
      const endDate = new Date(new Date(startDate).getTime() + 2 * 60 * 60 * 1000).toISOString();

      const result = await ActivityService.create({
        code: `MEETING-${Date.now()}`,
        name: values.title?.trim(),
        description: values.note?.trim() || '',
        activityType: 'hoc-tap',
        startDate,
        endDate,
        status: 'planned',
        location: values.location?.trim() || '',
        ctxhPoint: Number(values.ctxhPoint || 0),
      });

      const activityId = (result as any)?.data?.id ?? (result as any)?.id ?? (result as any)?.activityId;
      if (!activityId) {
        message.error('Đã tạo phiếu nhưng không lấy được activityId để sinh QR');
        return;
      }

      message.success('Tạo phiếu đăng ký sinh hoạt thành công');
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
        <div style={{ marginBottom: 24 }}>
          <h2 style={{ margin: 0, color: 'var(--text-primary)', fontSize: 24, fontWeight: 600 }}>Tạo phiếu đăng ký sinh hoạt</h2>
          <p style={{ margin: '8px 0 0', color: '#666' }}>Nhập toàn bộ thông tin trên một trang.</p>
        </div>

        <Form form={form} layout="vertical" initialValues={{ meetingType: 'regular', priority: 'normal', attachments: [], ctxhPoint: 0 }}>
          <Step1BasicInfo form={form} />
          <Divider />
          <Step2LocationOrganizers form={form} />
          <Divider />
          <Step3Target form={form} />
          <Divider />
          <Step4Agenda form={form} />
          <Divider />
          <Step5Attachments form={form} />
        </Form>

        <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 24 }}>
          <Button onClick={() => navigate({ to: '/admin/activity-management' })}>Hủy</Button>
          <Space>
            <Button type="primary" onClick={handleSubmit} loading={loading} icon={<CheckCircleOutlined />}>
              Lưu phiếu đăng ký
            </Button>
          </Space>
        </div>
      </Card>
    </div>
  );
}

