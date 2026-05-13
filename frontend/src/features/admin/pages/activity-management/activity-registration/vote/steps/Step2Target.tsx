// Step 2: Đối tượng tham gia - Biểu quyết
import { Col, Form, Row, Radio, Select } from 'antd';
import type { FormInstance } from 'antd/es/form';
import { useEffect, useState } from 'react';
import BranchService from '@services/api/branch.service';
import '../../steps/styles/RadioGroup.scss';

interface Step2TargetProps {
  form: FormInstance;
}

export default function Step2Target({ form }: Step2TargetProps) {
  const [branchOptions, setBranchOptions] = useState<{ label: string; value: string }[]>([]);
  const targetType = Form.useWatch('targetType', form);

  useEffect(() => {
    const loadBranches = async () => {
      try {
        const branches = await BranchService.getSelect();
        setBranchOptions(
          (branches || []).map((b: any) => ({
            label: b.name,
            value: String(b.id),
          })),
        );
      } catch {
        setBranchOptions([]);
      }
    };

    loadBranches();
  }, []);

  return (
    <div>
      <h3 style={{ marginBottom: '24px', color: 'var(--text-primary)', fontSize: '18px' }}>
        Đối tượng tham gia
      </h3>

      <Row gutter={16}>
        <Col span={24}>
          <Form.Item
            label="Đối tượng tham gia"
            name="targetType"
            rules={[{ required: true, message: 'Vui lòng chọn đối tượng' }]}
          >
            <Radio.Group className="activity-radio-group">
              <Radio value="all">Toàn bộ Đoàn viên khoa</Radio>
              <Radio value="branch">Theo chi đoàn</Radio>
              <Radio value="role">Theo vai trò</Radio>
            </Radio.Group>
          </Form.Item>
        </Col>

        {targetType === 'branch' && (
          <Col span={12}>
            <Form.Item
              label="Chi đoàn áp dụng"
              name="targetBranches"
              rules={[
                {
                  required: targetType === 'branch',
                  message: 'Vui lòng chọn ít nhất một chi đoàn',
                },
              ]}
            >
              <Select
                mode="multiple"
                allowClear
                size="large"
                placeholder="Chọn chi đoàn"
                style={{ borderRadius: '8px' }}
                options={branchOptions}
              />
            </Form.Item>
          </Col>
        )}

        {targetType === 'role' && (
          <Col span={12}>
            <Form.Item
              label="Vai trò áp dụng"
              name="targetRoles"
              rules={[
                {
                  required: targetType === 'role',
                  message: 'Vui lòng chọn ít nhất một vai trò',
                },
              ]}
            >
              <Select
                mode="multiple"
                allowClear
                size="large"
                placeholder="Chọn vai trò"
                style={{ borderRadius: '8px' }}
                options={[
                  { label: 'BCH Chi đoàn', value: 'bch' },
                  { label: 'Bí thư', value: 'secretary' },
                  { label: 'Đoàn viên', value: 'member' },
                ]}
              />
            </Form.Item>
          </Col>
        )}
      </Row>
    </div>
  );
}

