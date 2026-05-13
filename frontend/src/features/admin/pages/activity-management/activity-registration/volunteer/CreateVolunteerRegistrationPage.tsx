import { useState } from 'react';
import { Button, Card, Divider, Form, Space, message } from 'antd';
import { CheckCircleOutlined } from '@ant-design/icons';
import { useNavigate } from '@tanstack/react-router';
import Step1BasicInfo from './steps/Step1BasicInfo';
import Step2Target from './steps/Step2Target';
import Step3Slots from './steps/Step3Slots';
import Step4Attachments from './steps/Step4Attachments';
import ActivityService from '../../../../../../services/api/activity.service';
import type { VolunteerFormValues } from '../../../activity/volunteer/types';

export default function CreateVolunteerRegistrationPage() {
  const [form] = Form.useForm<VolunteerFormValues>();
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
        code: `VOLUNTEER-${Date.now()}`,
        name: values.title?.trim(),
        description: values.description?.trim() || '',
        activityType: 'tinh-nguyen',
        startDate: start?.toISOString ? start.toISOString() : String(start || new Date().toISOString()),
        endDate: end?.toISOString
          ? end.toISOString()
          : String(end || new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString()),
        status: 'planned',
        location: values.location?.trim() || '',
        ctxhPoint: Number(values.ctxhPoint || 0),
      });

      const activityId = (result as any)?.data?.id ?? (result as any)?.id ?? (result as any)?.activityId;
      if (!activityId) {
        message.error('Đã tạo phiếu nhưng không lấy được activityId để sinh QR');
        return;
      }

      message.success('Tạo phiếu đăng ký tình nguyện thành công');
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
          <h2 style={{ margin: 0, color: 'var(--text-primary)', fontSize: 24, fontWeight: 600 }}>Tạo phiếu đăng ký tình nguyện</h2>
          <p style={{ margin: '8px 0 0', color: '#666' }}>Nhập toàn bộ thông tin trên một trang.</p>
        </div>

        <Form form={form} layout="vertical" initialValues={{ requireHealthCheck: false, requireTraining: true, targetType: 'branch', slots: [{ id: 1, title: 'Hậu cần' }], ctxhPoint: 0 }}>
          <Step1BasicInfo form={form} />
          <Divider />
          <Step2Target form={form} />
          <Divider />
          <Step3Slots form={form} />
          <Divider />
          <Step4Attachments form={form} />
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

