import { Button, Form, Input, Modal, Select, message } from 'antd';
import { useEffect, useState } from 'react';
import MemberService from '../../../../../services/api/member.service';
import BranchService from '../../../../../services/api/branch.service';
import { BranchSelectOption } from '../../../../../app-types/youth-union-branch';

interface Props {
  onClose: () => void;
  onSuccess: () => void;
}

type FormValues = {
  fullName: string;
  email: string;
  phoneNumber?: string;
  studentId: string;
  branchId?: number;
  status?: 'active' | 'inactive';
};

const CreateUserModal: React.FC<Props> = ({ onClose, onSuccess }) => {
  const [form] = Form.useForm<FormValues>();
  const [submitting, setSubmitting] = useState(false);
  const [branches, setBranches] = useState<BranchSelectOption[]>([]);
  const [loadingBranches, setLoadingBranches] = useState(false);

  useEffect(() => {
    const fetchBranches = async () => {
      try {
        setLoadingBranches(true);
        const data = await BranchService.getSelect();
        setBranches(data || []);
      } catch {
        setBranches([]);
      } finally {
        setLoadingBranches(false);
      }
    };

    fetchBranches();
  }, []);

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      setSubmitting(true);

      const now = Date.now();
      const generatedCode = `DV${String(now).slice(-8)}`;

      await MemberService.create({
        code: generatedCode,
        fullName: values.fullName.trim(),
        email: values.email.trim(),
        phoneNumber: values.phoneNumber?.trim(),
        studentId: values.studentId.trim(),
        userName: values.studentId.trim(),
        branchId: values.branchId,
        status: values.status || 'active',
      } as any);

      message.success('Thêm tài khoản thành công');
      form.resetFields();
      onSuccess();
    } catch (error: any) {
      if (error?.errorFields) return;
      message.error(error?.message || 'Không thể thêm tài khoản');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      title="Thêm tài khoản mới"
      open
      onCancel={onClose}
      footer={[
        <Button key="cancel" onClick={onClose}>
          Hủy
        </Button>,
        <Button key="submit" type="primary" loading={submitting} onClick={handleSubmit}>
          Lưu
        </Button>,
      ]}
      destroyOnClose
    >
      <Form form={form} layout="vertical">
        <Form.Item
          label="Họ tên"
          name="fullName"
          rules={[{ required: true, message: 'Vui lòng nhập họ tên' }]}
        >
          <Input placeholder="Nhập họ tên" />
        </Form.Item>

        <Form.Item
          label="Email"
          name="email"
          rules={[
            { required: true, message: 'Vui lòng nhập email' },
            { type: 'email', message: 'Email không hợp lệ' },
          ]}
        >
          <Input placeholder="Nhập email" />
        </Form.Item>

        <Form.Item label="Số điện thoại" name="phoneNumber">
          <Input placeholder="Nhập số điện thoại" />
        </Form.Item>

        <Form.Item
          label="Mã sinh viên"
          name="studentId"
          rules={[{ required: true, message: 'Vui lòng nhập mã sinh viên' }]}
        >
          <Input placeholder="Nhập mã sinh viên, ví dụ: 1671020001" />
        </Form.Item>

        <Form.Item
          label="Chi đoàn"
          name="branchId"
          rules={[{ required: true, message: 'Vui lòng chọn chi đoàn' }]}
        >
          <Select
            placeholder="Chọn chi đoàn"
            loading={loadingBranches}
            showSearch
            optionFilterProp="label"
            options={branches.map((branch) => ({
              value: branch.id,
              label: `${branch.code} - ${branch.name}`,
            }))}
          />
        </Form.Item>

        <Form.Item label="Trạng thái" name="status" initialValue="active">
          <Select
            options={[
              { value: 'active', label: 'Đang hoạt động' },
              { value: 'inactive', label: 'Đã khóa' },
            ]}
          />
        </Form.Item>
      </Form>
    </Modal>
  );
};

export default CreateUserModal;
