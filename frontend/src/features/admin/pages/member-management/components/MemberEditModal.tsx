import { Modal, Form, Row, Col, Input, Select, DatePicker } from 'antd';
import type { YouthUnionMember } from '../../../../../app-types/youth-union-member';
import { BranchSelector } from '../../../../../components/common/BranchSelector';
import type { FormInstance } from 'antd';

interface MemberEditModalProps {
  open: boolean;
  member: YouthUnionMember | null;
  form: FormInstance<any>;
  onClose: () => void;
  onSubmit: (values: any) => void;
}

export function MemberEditModal({
  open,
  member,
  form,
  onClose,
  onSubmit,
}: MemberEditModalProps) {
  return (
    <Modal
      open={open && !!member}
      onCancel={onClose}
      centered
      width={720}
      okText="Cập nhật"
      cancelText="Hủy"
      title={
        <span>
          Cập nhật đoàn viên
          {member && (
            <span style={{ fontSize: 13, color: '#666', marginLeft: 8 }}>
              — {member.fullName}
            </span>
          )}
        </span>
      }
      onOk={() => form.submit()}
    >
      <Form form={form} layout="vertical" onFinish={onSubmit}>
        <Row gutter={16}>
          <Col span={12}>
            <Form.Item
              label="Mã Đoàn viên"
              name="code"
              rules={[{ required: true, message: 'Vui lòng nhập mã Đoàn viên' }]}
            >
              <Input placeholder="VD: CNTT1604-001" />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item
              label="Họ và tên"
              name="fullName"
              rules={[{ required: true, message: 'Vui lòng nhập họ tên' }]}
            >
              <Input />
            </Form.Item>
          </Col>
        </Row>

        <Row gutter={16}>
          <Col span={12}>
            <Form.Item label="Email" name="email">
              <Input />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item label="Số điện thoại" name="phoneNumber">
              <Input />
            </Form.Item>
          </Col>
        </Row>

        <Row gutter={16}>
          <Col span={24}>
            <Form.Item
              label="Chi đoàn"
              name="branchId"
              rules={[{ required: true, message: 'Vui lòng chọn chi đoàn' }]}
            >
              <BranchSelector
                placeholder="Chọn chi đoàn"
                style={{ width: '100%' }}
                allowClear
              />
            </Form.Item>
          </Col>
        </Row>

        <Row gutter={16}>
          <Col span={12}>
            <Form.Item
              label="Trạng thái"
              name="status"
              rules={[{ required: true, message: 'Vui lòng chọn trạng thái' }]}
            >
              <Select placeholder="Chọn trạng thái">
                <Select.Option value="active">🟢 Hoạt động</Select.Option>
                <Select.Option value="inactive">🔴 Không hoạt động</Select.Option>
                <Select.Option value="graduated">🎓 Đã tốt nghiệp</Select.Option>
                <Select.Option value="transferred">🔄 Đã chuyển</Select.Option>
              </Select>
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item label="Ngày vào Đoàn" name="joinDate">
              <DatePicker
                format="DD/MM/YYYY"
                style={{ width: '100%' }}
                placeholder="Chọn ngày vào Đoàn"
              />
            </Form.Item>
          </Col>
        </Row>
      </Form>
    </Modal>
  );
}
