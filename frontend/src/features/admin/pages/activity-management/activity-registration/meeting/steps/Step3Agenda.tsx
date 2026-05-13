// Step 3: Chương trình sinh hoạt - Sinh hoạt
import { Button, Col, Form, Input, Row, Space } from 'antd';
import type { FormInstance } from 'antd/es/form';
import { MinusCircleOutlined, PlusOutlined } from '@ant-design/icons';

interface Step3AgendaProps {
  form: FormInstance;
}

export default function Step3Agenda({ form: _form }: Step3AgendaProps) {
  return (
    <div>
      <h3 style={{ marginBottom: '24px', color: 'var(--text-primary)', fontSize: '18px' }}>
        Chương trình buổi sinh hoạt
      </h3>

      <Row gutter={16}>
        <Col span={24}>
          <Form.List name="agenda">
            {(fields, { add, remove }) => (
              <>
                <div style={{ marginBottom: '16px' }}>
                  <Button
                    type="dashed"
                    onClick={() => add()}
                    icon={<PlusOutlined />}
                    style={{ borderRadius: '8px' }}
                  >
                    Thêm mục chương trình
                  </Button>
                </div>

                {fields.map(({ key, ...field }) => (
                  <Form.Item
                    key={key}
                    {...field}
                    name={[field.name, 'title']}
                    label="Nội dung"
                    rules={[{ required: true, message: 'Vui lòng nhập nội dung' }]}
                  >
                    <Input />
                  </Form.Item>
                ))}
              </>
            )}
          </Form.List>
        </Col>
      </Row>
    </div>
  );
}

