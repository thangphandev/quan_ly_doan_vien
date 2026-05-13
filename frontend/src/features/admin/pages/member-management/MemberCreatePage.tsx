// Member Create Form Page - Thêm đoàn viên mới
import { useState } from 'react';
import { Card, Form, Input, Button, DatePicker, Select, message, Space, Row, Col } from 'antd';
import { SaveOutlined, ArrowLeftOutlined } from '@ant-design/icons';
import { useNavigate } from '@tanstack/react-router';
import dayjs from 'dayjs';
import MemberService from '../../../../services/api/member.service';
import type { CreateMemberRequest } from '../../../../app-types/youth-union-member';
import { MemberCreateForm } from './components/MemberCreateForm';

export default function MemberCreatePage() {
  const navigate = useNavigate();
  const [form] = Form.useForm<CreateMemberRequest>();
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (values: any) => {
    try {
      setSubmitting(true);

      const payload: CreateMemberRequest = {
        code:        values.code.trim(),
        fullName:    values.fullName.trim(),
        email:       values.email?.trim()       || undefined,
        phoneNumber: values.phoneNumber?.trim() || undefined,
        dateOfBirth: values.dateOfBirth
          ? dayjs(values.dateOfBirth).format('YYYY-MM-DD')
          : undefined,
        // gender: DB là BOOLEAN (true=Nam, false=Nữ, null=Khác)
        gender: values.gender === 'male'
          ? (true as unknown as string)
          : values.gender === 'female'
          ? (false as unknown as string)
          : undefined,
        address:  values.address  || undefined,
        joinDate: values.joinDate
          ? dayjs(values.joinDate).format('YYYY-MM-DD')
          : undefined,
        branchId:  values.branchId            || undefined,
        studentId: values.studentId?.trim()   || undefined,
        note:      values.note                || undefined,
      };

      await MemberService.create(payload);
      message.success('Thêm đoàn viên thành công');
      navigate({ to: '/admin/member-management' });
    } catch (error: any) {
      const msg =
        error?.response?.data?.message ||
        'Không thể thêm đoàn viên. Vui lòng kiểm tra lại thông tin.';
      message.error(msg);
      console.error('Error creating member:', error);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div style={{ padding: '24px' }}>
      {/* Header */}
      <div style={{ marginBottom: 24 }}>
        <Button
          icon={<ArrowLeftOutlined />}
          onClick={() => navigate({ to: '/admin/member-management' })}
          style={{ borderRadius: 8 }}
        >
          Quay lại danh sách
        </Button>
      </div>

      <Card title="Thêm đoàn viên mới" style={{ maxWidth: 900 }}>
        <MemberCreateForm
          form={form}
          onFinish={handleSubmit}
          submitting={submitting}
        />
      </Card>
    </div>
  );
}