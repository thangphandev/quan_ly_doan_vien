import { useMemo } from 'react';
import { Alert, Button, Card, Space, Typography } from 'antd';
import { CopyOutlined, QrcodeOutlined } from '@ant-design/icons';
import { QRCodeSVG } from 'qrcode.react';
import { useNavigate } from '@tanstack/react-router';

const { Title, Text } = Typography;

export default function RegistrationQRCodePage() {
  const navigate = useNavigate();
  const search = useMemo(() => new URLSearchParams(window.location.search), []);
  const activityId = Number(search.get('activityId') || 0);
  const registerPath = `/dang-ky/qr?activityId=${activityId}`;
  const registerUrl = `${window.location.origin}${registerPath}`;

  const openRegisterFormNewTab = () => {
    window.open(registerPath, '_blank', 'noopener,noreferrer');
  };

  const copyUrl = async () => {
    await navigator.clipboard.writeText(registerUrl);
  };

  return (
    <div style={{ padding: 24, backgroundColor: 'var(--background-color)', minHeight: '100vh' }}>
      <Card>
        <Title level={3}>Hoàn thành tạo phiếu đăng ký</Title>
        <Text type="secondary">Quét QR hoặc bấm nút bên dưới để mở form sinh viên.</Text>

        {!activityId ? (
          <Alert
            style={{ marginTop: 16 }}
            type="error"
            showIcon
            message="Thiếu activityId"
            description="Không thể sinh QR vì thiếu mã hoạt động."
          />
        ) : (
          <div style={{ marginTop: 24, textAlign: 'center' }}>
            <div
              style={{
                display: 'inline-block',
                background: '#fff',
                padding: 16,
                borderRadius: 12,
                boxShadow: '0 4px 16px rgba(0,0,0,0.08)',
              }}
            >
              <QRCodeSVG value={registerUrl} size={260} includeMargin level="H" />
            </div>
            <div style={{ marginTop: 16 }}>
              <Text copyable>{registerUrl}</Text>
            </div>
          </div>
        )}

        <Space style={{ marginTop: 24 }}>
          <Button onClick={() => navigate({ to: '/admin/activity-management/registration' })}>
            Về danh sách đăng ký
          </Button>
          <Button
            type="primary"
            icon={<QrcodeOutlined />}
            disabled={!activityId}
            onClick={openRegisterFormNewTab}
          >
            Quét QR
          </Button>
          <Button icon={<CopyOutlined />} disabled={!activityId} onClick={copyUrl}>
            Copy link form
          </Button>
        </Space>
      </Card>
    </div>
  );
}
