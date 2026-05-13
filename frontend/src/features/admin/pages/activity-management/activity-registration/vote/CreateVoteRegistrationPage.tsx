import { useState } from 'react';
import { Button, Card, Divider, Form, Space, message } from 'antd';
import { CheckCircleOutlined } from '@ant-design/icons';
import { useNavigate } from '@tanstack/react-router';
import Step1BasicInfo from './steps/Step1BasicInfo';
import Step2Target from './steps/Step2Target';
import Step3Options from './steps/Step3Options';
import Step4Configuration from './steps/Step4Configuration';
import ActivityService from '../../../../../../services/api/activity.service';
import type { VoteFormValues } from '../../../activity/vote/types';

export default function CreateVoteRegistrationPage() {
  const [form] = Form.useForm<VoteFormValues>();
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async () => {
    try {
      await form.validateFields();
      setLoading(true);

      const values = form.getFieldsValue(true) as any;
      const now = new Date().toISOString();
      const deadline =
        values.deadline?.toDate?.()?.toISOString?.() ||
        (values.deadline
          ? new Date(values.deadline).toISOString()
          : new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString());

      const result = await ActivityService.create({
        code: `VOTE-${Date.now()}`,
        name: String(values.title || '').trim(),
        description: values.description?.trim?.() || '',
        activityType: 'thi-dua',
        startDate: now,
        endDate: deadline,
        status: 'planned',
        ctxhPoint: Number(values.ctxhPoint || 0),
      });

      const activityId = (result as any)?.data?.id ?? (result as any)?.id ?? (result as any)?.activityId;
      if (!activityId) {
        message.error('Đã tạo phiếu nhưng không lấy được activityId để sinh QR');
        return;
      }

      message.success('Tạo phiếu đăng ký biểu quyết thành công');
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
          <h2 style={{ margin: 0, color: 'var(--text-primary)', fontSize: 24, fontWeight: 600 }}>Tạo phiếu đăng ký biểu quyết</h2>
          <p style={{ margin: '8px 0 0', color: '#666' }}>Nhập toàn bộ thông tin trên một trang.</p>
        </div>

        <Form form={form} layout="vertical" preserve initialValues={{ isAnonymous: true, allowMultiple: false, targetType: 'all', options: [{ label: 'Đồng ý' }, { label: 'Không đồng ý' }], ctxhPoint: 0 }}>
          <Step1BasicInfo form={form} />
          <Divider />
          <Step2Target form={form} />
          <Divider />
          <Step3Options form={form} />
          <Divider />
          <Step4Configuration form={form} />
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

