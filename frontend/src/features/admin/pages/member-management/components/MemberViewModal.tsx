import { Modal, Tag, Card, Descriptions } from 'antd';
import type { YouthUnionMember } from '../../../../../app-types/youth-union-member';

interface MemberViewModalProps {
  open: boolean;
  member: YouthUnionMember | null;
  onClose: () => void;
  getStatusColor: (status?: string) => string;
  getStatusText: (status?: string) => string;
}

export function MemberViewModal({
  open,
  member,
  onClose,
  getStatusColor,
  getStatusText,
}: MemberViewModalProps) {
  return (
    <Modal
      open={open && !!member}
      onCancel={onClose}
      footer={null}
      centered
      width={720}
      title={null}
    >
      {member && (
        <>
          <div
            style={{
              borderRadius: 16,
              padding: 24,
              marginBottom: 24,
              background: 'linear-gradient(90deg, #6366F1, #8B5CF6)',
              color: '#fff',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
            }}
          >
            <div>
              <div style={{ fontSize: 22, fontWeight: 600 }}>
                {member.fullName || 'Chưa có tên'}
              </div>
              <div style={{ marginTop: 8, fontSize: 14, opacity: 0.9 }}>
                Mã ĐV: {member.code || 'Chưa có'}
              </div>
            </div>
            <Tag
              color={getStatusColor(member.status)}
              style={{
                borderRadius: 999,
                padding: '6px 16px',
                background: '#fff',
                color: '#ff4d4f',
                fontWeight: 500,
              }}
            >
              {getStatusText(member.status)}
            </Tag>
          </div>

          <Card
            title="Thông tin chi tiết"
            bordered={false}
            style={{
              borderRadius: 16,
              boxShadow: '0 10px 30px rgba(15, 23, 42, 0.08)',
            }}
          >
            <Descriptions column={2} bordered>
              <Descriptions.Item label="Mã ĐV">
                {member.code || 'Chưa có'}
              </Descriptions.Item>
              <Descriptions.Item label="MSSV">
                {member.studentId || 'Chưa có'}
              </Descriptions.Item>
              <Descriptions.Item label="Email">
                {member.email || 'Chưa có'}
              </Descriptions.Item>
              <Descriptions.Item label="Số điện thoại">
                {member.phoneNumber || 'Chưa có'}
              </Descriptions.Item>
              <Descriptions.Item label="Chi đoàn">
                {member.branch?.name || 'Chưa có thông tin'}
              </Descriptions.Item>
              <Descriptions.Item label="Chức vụ">
                {(() => {
                  const pos = (member as any).position;
                  if (!pos) return 'Chưa có';
                  const map: Record<string, string> = {
                    bi_thu: 'Bí thư',
                    pho_bi_thu: 'Phó Bí thư',
                    uy_vien: 'Ủy viên BCH',
                    doan_vien: 'Đoàn viên',
                  };
                  return map[pos] || pos;
                })()}
              </Descriptions.Item>
              <Descriptions.Item label="Ngày vào Đoàn" span={2}>
                {member.joinDate
                  ? new Date(member.joinDate).toLocaleDateString('vi-VN')
                  : 'Chưa có thông tin'}
              </Descriptions.Item>
            </Descriptions>
          </Card>
        </>
      )}
    </Modal>
  );
}
