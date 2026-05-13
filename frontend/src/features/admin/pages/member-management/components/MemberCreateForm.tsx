import { Form, Input, Button, DatePicker, Select, Space, Row, Col } from 'antd';
import { SaveOutlined } from '@ant-design/icons';
import { BranchSelector } from '../../../../../components/common/BranchSelector';
import type { FormInstance } from 'antd';

const { TextArea } = Input;

interface MemberCreateFormProps {
  form: FormInstance;
  onFinish: (values: any) => void;
  submitting: boolean;
}

export function MemberCreateForm({ form, onFinish, submitting }: MemberCreateFormProps) {
  return (
    <Form
      form={form}
      layout="vertical"
      onFinish={onFinish}
      initialValues={{ gender: 'male' }}
      autoComplete="off"
    >
      <Row gutter={16}>
        <Col span={8}>
          <Form.Item
            label="Mã Đoàn viên"
            name="code"
            rules={[{ required: true, message: 'Vui lòng nhập mã Đoàn viên' }]}
          >
            <Input placeholder="VD: DV001" allowClear />
          </Form.Item>
        </Col>
        <Col span={8}>
          <Form.Item label="MSSV" name="studentId">
            <Input placeholder="Nhập MSSV" allowClear />
          </Form.Item>
        </Col>
        <Col span={8}>
          <Form.Item
            label="Họ và tên"
            name="fullName"
            rules={[{ required: true, message: 'Vui lòng nhập họ và tên' }]}
          >
            <Input placeholder="Nguyễn Văn A" allowClear />
          </Form.Item>
        </Col>
      </Row>

      <Row gutter={16}>
        <Col span={8}>
          <Form.Item
            label="Email"
            name="email"
            rules={[{ type: 'email', message: 'Email không hợp lệ' }]}
          >
            <Input placeholder="example@email.com" allowClear />
          </Form.Item>
        </Col>
        <Col span={8}>
          <Form.Item
            label="Số điện thoại"
            name="phoneNumber"
            rules={[
              {
                pattern: /^[0-9]{10,11}$/,
                message: 'Số điện thoại không hợp lệ (10-11 số)',
              },
            ]}
          >
            <Input placeholder="Nhập số điện thoại" allowClear />
          </Form.Item>
        </Col>
        <Col span={8}>
          <Form.Item label="Ngày sinh" name="dateOfBirth">
            <DatePicker
              style={{ width: '100%' }}
              format="DD/MM/YYYY"
              placeholder="Chọn ngày sinh"
            />
          </Form.Item>
        </Col>
      </Row>

      <Row gutter={16}>
        <Col span={12}>
          <Form.Item label="Giới tính" name="gender">
            <Select
              placeholder="Chọn giới tính"
              allowClear
              options={[
                { label: 'Nam',  value: 'male'   },
                { label: 'Nữ',   value: 'female' },
                { label: 'Khác', value: 'other'  },
              ]}
            />
          </Form.Item>
        </Col>
        <Col span={12}>
          <Form.Item
            label="Chi đoàn"
            name="branchId"
            rules={[{ required: true, message: 'Vui lòng chọn chi đoàn' }]}
          >
            <BranchSelector
              onChange={(value) => form.setFieldsValue({ branchId: value })}
              style={{ width: '100%' }}
            />
          </Form.Item>
        </Col>
      </Row>

      <Row gutter={16}>
        <Col span={8}>
          <Form.Item label="Ngày vào Đoàn" name="joinDate">
            <DatePicker
              style={{ width: '100%' }}
              format="DD/MM/YYYY"
              placeholder="Chọn ngày vào Đoàn"
            />
          </Form.Item>
        </Col>
      </Row>

      <Row gutter={16}>
        <Col span={12}>
          <Form.Item label="Địa chỉ" name="address">
            <TextArea rows={2} placeholder="Địa chỉ liên lạc" />
          </Form.Item>
        </Col>
        <Col span={12}>
          <Form.Item label="Ghi chú" name="note">
            <TextArea rows={2} placeholder="Ghi chú thêm (không bắt buộc)" />
          </Form.Item>
        </Col>
      </Row>

      <Form.Item style={{ marginTop: 16 }}>
        <Space>
          <Button
            type="primary"
            htmlType="submit"
            icon={<SaveOutlined />}
            loading={submitting}
            style={{ borderRadius: 8 }}
          >
            Lưu Đoàn viên
          </Button>
          <Button
            htmlType="button"
            onClick={() => form.resetFields()}
            style={{ borderRadius: 8 }}
          >
            Nhập lại
          </Button>
        </Space>
      </Form.Item>
    </Form>
  );
}
