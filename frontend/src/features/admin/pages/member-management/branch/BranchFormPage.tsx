// Branch Create/Edit Form Page
import { useState, useEffect } from 'react';
import { Card, Form, Input, Button, Space, DatePicker, Select, message, Spin, Alert } from 'antd';
import { ArrowLeftOutlined, SaveOutlined, PlusOutlined } from '@ant-design/icons';
import { useNavigate, useParams } from '@tanstack/react-router';
import BranchService from '../../../../../services/api/branch.service';
import type {
  YouthUnionBranch,
  CreateBranchRequest,
  UpdateBranchRequest,
} from '../../../../../app-types/youth-union-branch';
import dayjs from 'dayjs';
import { MemberSelector } from '../../../../../components/common/MemberSelector';

const { TextArea } = Input;

interface BranchFormPageProps {
  mode: 'create' | 'edit';
}

export default function BranchFormPage({ mode }: BranchFormPageProps) {
  const navigate = useNavigate();
  const { id } = useParams({ strict: false });
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (mode === 'edit' && id) {
      fetchBranch(Number(id));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode, id]);

  const normalizeStatus = (status: string | number | undefined): 'active' | 'inactive' => {
    if (status === 'active' || status === 1 || status === '1') return 'active';
    return 'inactive';
  };

  const fetchBranch = async (branchId: number) => {
    try {
      setLoading(true);
      const branch: YouthUnionBranch = await BranchService.getById(branchId);
      const committeeMemberIds = (branch.committeeMembers || []).map((m) => m.id).filter(Boolean);
      form.setFieldsValue({
        ...branch,
        status: normalizeStatus(branch.status as string | number),
        establishedDate: branch.establishedDate
          ? dayjs(branch.establishedDate, 'YYYY-MM-DD')
          : null,
        president_id: branch.viceSecretaryId ? Number(branch.viceSecretaryId) : undefined,
        secretary_id: branch.secretaryId ? Number(branch.secretaryId) : undefined,
        committee_member_ids: committeeMemberIds.length > 0 ? committeeMemberIds : undefined,
      });
    } catch (error) {
      message.error('Không thể tải thông tin chi đoàn');
      console.error('Error fetching branch:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (values: CreateBranchRequest | UpdateBranchRequest) => {
    try {
      setSubmitting(true);
      const data = {
        ...values,
        status: normalizeStatus(values.status as string | number),
        establishedDate: values.establishedDate
          ? dayjs(values.establishedDate as unknown as dayjs.Dayjs).format('YYYY-MM-DD')
          : null,
      };

      if (mode === 'create') {
        await BranchService.create(data as CreateBranchRequest);
        message.success('Tạo chi đoàn thành công!');
      } else {
        await BranchService.update(Number(id), data as UpdateBranchRequest);
        
        // Cập nhật chức vụ nếu có thay đổi
        if ((values as any).president_id) {
          await BranchService.assignBranchRole(Number(id), Number((values as any).president_id), 'Phó Bí thư');
        }
        if ((values as any).secretary_id) {
          await BranchService.assignBranchRole(Number(id), Number((values as any).secretary_id), 'Bí thư');
        }
        // Cập nhật Ủy viên
        const committeeIds: number[] = (values as any).committee_member_ids || [];
        for (const cId of committeeIds) {
          await BranchService.assignBranchRole(Number(id), cId, 'Ủy viên');
        }
        
        message.success('Cập nhật chi đoàn thành công!');
      }

      navigate({ to: '/admin/branch' });
    } catch (error) {
      message.error(
        mode === 'create' ? 'Không thể tạo chi đoàn' : 'Không thể cập nhật chi đoàn'
      );
      console.error('Error submitting branch:', error);
    } finally {
      setSubmitting(false);
    }
  };

  const handleCancel = () => {
    navigate({ to: '/admin/branch' });
  };

  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: '100px 0' }}>
        <Spin size="large" tip="Đang tải thông tin chi đoàn..." />
      </div>
    );
  }

  return (
    <div style={{ padding: '24px' }}>
      {/* ── Header / Back button ─────────────────────────────── */}
      <div style={{ marginBottom: '24px' }}>
        <Button
          icon={<ArrowLeftOutlined />}
          onClick={handleCancel}
          style={{ borderRadius: 8 }}
        >
          Quay lại danh sách
        </Button>
      </div>

      {/* ── Form Card ───────────────────────────────────────── */}
      <Card
        title={
          <Space>
            {mode === 'create' && <PlusOutlined />}
            <span>
              {mode === 'create' ? 'Thêm chi đoàn mới' : `Chỉnh sửa chi đoàn`}
            </span>
          </Space>
        }
        style={{ maxWidth: 720 }}
      >
        <Form
          form={form}
          layout="vertical"
          onFinish={handleSubmit}
          initialValues={{ status: 'active' }}
          autoComplete="off"
        >
          {/* Mã chi đoàn */}
          <Form.Item
            name="code"
            label="Mã chi đoàn"
            rules={[
              { required: true, message: 'Vui lòng nhập mã chi đoàn' },
              { min: 2, message: 'Mã phải có ít nhất 2 ký tự' },
            ]}
          >
            <Input placeholder="VD: CD-K15-01" allowClear />
          </Form.Item>

          {/* Tên chi đoàn */}
          <Form.Item
            name="name"
            label="Tên chi đoàn"
            rules={[
              { required: true, message: 'Vui lòng nhập tên chi đoàn' },
              { min: 3, message: 'Tên phải có ít nhất 3 ký tự' },
            ]}
          >
            <Input placeholder="Nhập tên chi đoàn" allowClear />
          </Form.Item>

          {/* Mô tả */}
          <Form.Item name="description" label="Mô tả">
            <TextArea
              rows={3}
              placeholder="Mô tả ngắn về chi đoàn (không bắt buộc)"
              showCount
              maxLength={500}
            />
          </Form.Item>

          {/* Trạng thái */}
          <Form.Item
            name="status"
            label="Trạng thái"
            rules={[{ required: true, message: 'Vui lòng chọn trạng thái' }]}
          >
            <Select
              options={[
                { value: 'active',   label: '🟢 Hoạt động' },
                { value: 'inactive', label: '🔴 Không hoạt động' },
              ]}
            />
          </Form.Item>

          {/* Ngày thành lập */}
          <Form.Item
            name="establishedDate"
            label="Ngày thành lập"
            rules={[{ required: true, message: 'Vui lòng chọn ngày thành lập' }]}
          >
            <DatePicker
              format="DD/MM/YYYY"
              style={{ width: '100%' }}
              placeholder="Chọn ngày thành lập"
            />
          </Form.Item>

          {mode === 'edit' && (
            <>
              <Alert
                message="Lưu ý: Mỗi đoàn viên chỉ đảm nhận 1 chức vụ trong chi đoàn. Khi bổ nhiệm chức vụ mới, người đang giữ chức vụ đó sẽ tự động chuyển về Đoàn viên."
                type="info"
                showIcon
                style={{ marginBottom: 16, borderRadius: 8 }}
              />

              {/* Bí thư chi đoàn */}
              <Form.Item
                label="Bí thư chi đoàn"
                name="secretary_id"
                tooltip="Chọn đoàn viên làm Bí thư chi đoàn"
              >
                <MemberSelector placeholder="Chọn Bí thư chi đoàn" allowClear branchId={Number(id)} />
              </Form.Item>

              {/* Phó Bí thư chi đoàn */}
              <Form.Item
                label="Phó Bí thư chi đoàn"
                name="president_id"
                tooltip="Chọn đoàn viên làm Phó Bí thư chi đoàn"
              >
                <MemberSelector placeholder="Chọn Phó Bí thư chi đoàn" allowClear branchId={Number(id)} />
              </Form.Item>

              {/* Ủy viên chi đoàn */}
              <Form.Item
                label="Ủy viên chi đoàn"
                name="committee_member_ids"
                tooltip="Chọn đoàn viên làm Ủy viên chi đoàn (có thể chọn nhiều)"
              >
                <MemberSelector
                  placeholder="Chọn Ủy viên chi đoàn"
                  allowClear
                  branchId={Number(id)}
                  mode="multiple"
                />
              </Form.Item>
            </>
          )}

          {/* ── Nút hành động ─────────────────────────────────── */}
          <Form.Item style={{ marginBottom: 0, marginTop: 16 }}>
            <Space>
              <Button
                type="primary"
                htmlType="submit"
                loading={submitting}
                icon={<SaveOutlined />}
                style={{
                  background:
                    'linear-gradient(135deg, var(--primary-color, #1890ff) 0%, #40a9ff 100%)',
                  border: 'none',
                  borderRadius: 8,
                  height: 40,
                  paddingInline: 28,
                  fontWeight: 600,
                  boxShadow: '0 4px 12px rgba(24,144,255,0.25)',
                }}
              >
                {submitting
                  ? mode === 'create'
                    ? 'Đang tạo...'
                    : 'Đang lưu...'
                  : mode === 'create'
                  ? 'Tạo chi đoàn'
                  : 'Lưu thay đổi'}
              </Button>

              <Button
                onClick={handleCancel}
                disabled={submitting}
                style={{ borderRadius: 8, height: 40, paddingInline: 20 }}
              >
                Hủy
              </Button>
            </Space>
          </Form.Item>
        </Form>
      </Card>
    </div>
  );
}
