import { useEffect, useMemo, useState } from 'react';
import {
  Alert,
  Button,
  Card,
  Col,
  Descriptions,
  Form,
  Input,
  Row,
  Space,
  Spin,
  Typography,
  message,
} from 'antd';
import dayjs from 'dayjs';
import ActivityService from '../../../services/api/activity.service';

const { Title, Text } = Typography;

type PublicActivity = {
  id: number;
  code: string;
  name: string;
  description?: string | null;
  start_date?: string;
  end_date?: string;
  location?: string | null;
  ctxh_point?: number;
};

export default function QRRegisterPage() {
  const [loadingActivity, setLoadingActivity] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [activity, setActivity] = useState<PublicActivity | null>(null);
  const [submitResult, setSubmitResult] = useState<{
    type: 'success' | 'warning' | 'error';
    title: string;
    description: string;
  } | null>(null);
  const [form] = Form.useForm();

  const searchParams = useMemo(() => new URLSearchParams(window.location.search), []);
  const activityIdParam = searchParams.get('activityId');

  useEffect(() => {
    if (!activityIdParam) return;
    loadActivity(Number(activityIdParam));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activityIdParam]);

  const loadActivity = async (activityId: number) => {
    try {
      setLoadingActivity(true);
      const data = await ActivityService.getPublicById(activityId);
      if (!data) {
        message.error('Không tìm thấy hoạt động');
        setActivity(null);
        return;
      }
      setActivity(data as PublicActivity);
    } catch (error: any) {
      message.error(error?.response?.data?.message || 'Không thể tải thông tin hoạt động');
      setActivity(null);
    } finally {
      setLoadingActivity(false);
    }
  };

  const handleSubmit = async (values: any) => {
    if (!activity?.id) {
      message.error('Thiếu activityId. Vui lòng mở lại từ trang QR của admin.');
      return;
    }

    try {
      setSubmitting(true);
      setSubmitResult(null);
      await ActivityService.registerFromPublicForm(activity.id, {
        fullName: values.fullName,
        studentCode: values.studentCode,
        email: values.email,
        phoneNumber: values.phoneNumber,
        note: values.note,
      });
      message.success('Đăng ký thành công, vui lòng chờ duyệt');
      setSubmitResult({
        type: 'success',
        title: 'Đăng ký thành công',
        description: `Sinh viên ${values.fullName} (${values.studentCode}) đã đăng ký hoạt động ${activity.name}. Điểm CTXH của hoạt động: ${Number(activity.ctxh_point || 0)} điểm.`,
      });
      form.resetFields();
    } catch (error: any) {
      const apiMessage = error?.response?.data?.message || 'Không thể đăng ký hoạt động';
      const isAlreadyRegistered = String(apiMessage).toLowerCase().includes('đã đăng ký');
      setSubmitResult({
        type: isAlreadyRegistered ? 'warning' : 'error',
        title: isAlreadyRegistered ? 'Sinh viên đã đăng ký trước đó' : 'Đăng ký chưa thành công',
        description: isAlreadyRegistered
          ? `${apiMessage} Điểm CTXH của hoạt động: ${Number(activity.ctxh_point || 0)} điểm.`
          : apiMessage,
      });
      message.error(apiMessage);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div style={{ padding: 24, minHeight: 'calc(100vh - 64px)' }}>
      <Card>
        <Space direction="vertical" size="large" style={{ width: '100%' }}>
          <div style={{ textAlign: 'center' }}>
            <Title level={3} style={{ marginBottom: 4 }}>
              Phiếu đăng ký tham gia hoạt động
            </Title>
            <Text type="secondary">Biểu mẫu đăng ký dành cho sinh viên</Text>
          </div>

          {!activityIdParam && (
            <Alert
              type="warning"
              message="Thiếu activityId"
              description="Link chưa có mã hoạt động. Hãy mở lại từ trang QR của admin."
              showIcon
            />
          )}

          <Spin spinning={loadingActivity}>
            {activity && (
              <Descriptions bordered size="small" column={1} title="Thông tin hoạt động">
                <Descriptions.Item label="Mã">{activity.code}</Descriptions.Item>
                <Descriptions.Item label="Tên hoạt động">{activity.name}</Descriptions.Item>
                <Descriptions.Item label="Địa điểm">{activity.location || '-'}</Descriptions.Item>
                <Descriptions.Item label="Thời gian">
                  {activity.start_date ? dayjs(activity.start_date).format('DD/MM/YYYY HH:mm') : '-'}
                </Descriptions.Item>
                <Descriptions.Item label="Điểm CTXH">{Number(activity.ctxh_point || 0)}</Descriptions.Item>
              </Descriptions>
            )}
          </Spin>

          <Card title="Phiếu đăng ký sinh viên" size="small">
            {submitResult && (
              <Alert
                style={{ marginBottom: 16 }}
                type={submitResult.type}
                showIcon
                message={submitResult.title}
                description={submitResult.description}
              />
            )}
            <Form layout="vertical" form={form} onFinish={handleSubmit}>
              <Row gutter={16}>
                <Col xs={24} md={12}>
                  <Form.Item
                    label="Họ và tên"
                    name="fullName"
                    rules={[{ required: true, message: 'Vui lòng nhập họ và tên' }]}
                  >
                    <Input placeholder="Nguyễn Văn A" />
                  </Form.Item>
                </Col>
                <Col xs={24} md={12}>
                  <Form.Item
                    label="Mã sinh viên"
                    name="studentCode"
                    rules={[{ required: true, message: 'Vui lòng nhập mã sinh viên' }]}
                  >
                    <Input placeholder="B19DCCN001" />
                  </Form.Item>
                </Col>
                <Col xs={24} md={12}>
                  <Form.Item
                    label="Email"
                    name="email"
                    rules={[
                      { required: true, message: 'Vui lòng nhập email' },
                      { type: 'email', message: 'Email không đúng định dạng' },
                    ]}
                  >
                    <Input placeholder="sv@example.com" />
                  </Form.Item>
                </Col>
                <Col xs={24} md={12}>
                  <Form.Item
                    label="Số điện thoại"
                    name="phoneNumber"
                    rules={[
                      { required: true, message: 'Vui lòng nhập số điện thoại' },
                      { pattern: /^(0|\+84)\d{9,10}$/, message: 'Số điện thoại không hợp lệ' },
                    ]}
                  >
                    <Input placeholder="09xxxxxxxx" />
                  </Form.Item>
                </Col>
                <Col span={24}>
                  <Form.Item label="Ghi chú" name="note">
                    <Input.TextArea rows={3} placeholder="Thông tin thêm (nếu có)" />
                  </Form.Item>
                </Col>
              </Row>

              <Space>
                <Button type="primary" htmlType="submit" loading={submitting}>
                  Nộp đăng ký
                </Button>
              </Space>
            </Form>
          </Card>
        </Space>
      </Card>
    </div>
  );
}
