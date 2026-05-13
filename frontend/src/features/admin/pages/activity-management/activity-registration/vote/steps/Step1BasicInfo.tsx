import { Col, DatePicker, Form, Input, InputNumber, Row } from 'antd';
import type { FormInstance } from 'antd/es/form';
import StyledSwitch from '../../../../../../../components/common/StyledSwitch';

const { TextArea } = Input;

interface Step1BasicInfoProps {
  form: FormInstance;
}

export default function Step1BasicInfo({ form: _form }: Step1BasicInfoProps) {
  return (
    <div>
      <h3 style={{ marginBottom: 24, color: 'var(--text-primary)', fontSize: 18 }}>Thông tin cơ bản</h3>

      <Row gutter={16}>
        <Col span={16}>
          <Form.Item label="Tiêu đề biểu quyết" name="title" rules={[{ required: true, message: 'Vui lòng nhập tiêu đề' }]}>
            <Input size="large" placeholder="Ví dụ: Bình chọn kế hoạch hoạt động" style={{ borderRadius: 8 }} />
          </Form.Item>
        </Col>

        <Col span={8}>
          <Form.Item label="Hạn cuối tham gia" name="deadline">
            <DatePicker showTime format="DD/MM/YYYY HH:mm" style={{ width: '100%', borderRadius: 8 }} size="large" />
          </Form.Item>
        </Col>

        <Col span={8}>
          <Form.Item label="Điểm CTXH" name="ctxhPoint">
            <InputNumber min={0} size="large" style={{ width: '100%' }} placeholder="Ví dụ: 3" />
          </Form.Item>
        </Col>

        <Col span={8}>
          <Form.Item label="Biểu quyết ẩn danh" name="isAnonymous" valuePropName="checked">
            <StyledSwitch checkedChildren="Ẩn danh" unCheckedChildren="Hiển tên" />
          </Form.Item>
        </Col>

        <Col span={8}>
          <Form.Item label="Cho phép chọn nhiều phương án" name="allowMultiple" valuePropName="checked">
            <StyledSwitch checkedChildren="Nhiều lựa chọn" unCheckedChildren="Một lựa chọn" />
          </Form.Item>
        </Col>

        <Col span={24}>
          <Form.Item label="Mô tả / nội dung" name="description">
            <TextArea rows={3} placeholder="Mô tả nội dung biểu quyết" style={{ borderRadius: 8 }} />
          </Form.Item>
        </Col>
      </Row>
    </div>
  );
}
