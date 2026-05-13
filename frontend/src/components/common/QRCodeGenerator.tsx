import React, { useEffect, useMemo, useState } from 'react';
import { Modal, Button, Space, message, Alert, Spin } from 'antd';
import { QrcodeOutlined, DownloadOutlined, PrinterOutlined } from '@ant-design/icons';
import { QRCodeSVG } from 'qrcode.react';
import ActivityService from '../../services/api/activity.service';

interface QRCodeGeneratorProps {
  activityId: number;
  activityName: string;
  visible: boolean;
  onClose: () => void;
}

const QRCodeGenerator: React.FC<QRCodeGeneratorProps> = ({
  activityId,
  activityName,
  visible,
  onClose,
}) => {
  // Base URL để tạo QR. Ưu tiên dùng domain/IP cấu hình qua ENV để các thiết bị khác truy cập được.
  // Ví dụ: VITE_PUBLIC_BASE_URL="http://192.168.1.10:5173"
  const baseUrl = useMemo(
    () => import.meta.env.VITE_PUBLIC_BASE_URL || window.location.origin,
    [],
  );

  const [qrData, setQrData] = useState<string>('');
  const [expiresAt, setExpiresAt] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!visible) {
      setQrData('');
      setExpiresAt(null);
      setError(null);
      setLoading(false);
      return;
    }

    let active = true;
    const loadToken = async () => {
      try {
        setLoading(true);
        setError(null);
        const result = await ActivityService.generateQRCodeToken(activityId, 'attendance');
        if (!active) return;
        setQrData(`${baseUrl}/check-in/qr?activityId=${activityId}&token=${result.token}`);
        setExpiresAt(result.expiresAt || null);
      } catch (err: any) {
        if (!active) return;
        setError(err?.message || 'Không thể tạo QR code');
        setQrData('');
        setExpiresAt(null);
      } finally {
        if (active) setLoading(false);
      }
    };

    loadToken();
    return () => {
      active = false;
    };
  }, [visible, activityId, baseUrl]);

  const handleDownload = () => {
    if (!qrData) {
      message.error('Chưa có QR code để tải xuống');
      return;
    }
    const svg = document.getElementById('qr-code-svg');
    if (!svg) return;

    const svgData = new XMLSerializer().serializeToString(svg);
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    const img = new Image();

    img.onload = () => {
      canvas.width = img.width;
      canvas.height = img.height;
      ctx?.drawImage(img, 0, 0);
      const pngFile = canvas.toDataURL('image/png');
      const downloadLink = document.createElement('a');
      downloadLink.download = `QR-Code-${activityName}-${activityId}.png`;
      downloadLink.href = pngFile;
      downloadLink.click();
      message.success('Đã tải xuống QR code');
    };

    img.src = 'data:image/svg+xml;base64,' + btoa(unescape(encodeURIComponent(svgData)));
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <Modal
      title={
        <Space>
          <QrcodeOutlined />
          <span>QR Code điểm danh - {activityName}</span>
        </Space>
      }
      open={visible}
      onCancel={onClose}
      footer={[
        <Button key="download" icon={<DownloadOutlined />} onClick={handleDownload}>
          Tải xuống
        </Button>,
        <Button key="print" icon={<PrinterOutlined />} onClick={handlePrint}>
          In
        </Button>,
        <Button key="close" onClick={onClose}>
          Đóng
        </Button>,
      ]}
      width={500}
      centered
    >
      <div style={{ textAlign: 'center', padding: '20px 0' }}>
        {error && (
          <Alert
            type="error"
            message="Không thể tạo QR"
            description={error}
            showIcon
            style={{ marginBottom: 16 }}
          />
        )}
        {loading && (
          <div style={{ padding: '40px 0' }}>
            <Spin tip="Đang tạo QR code..." />
          </div>
        )}
        {!loading && qrData && (
          <div
            style={{
              display: 'inline-block',
              padding: '20px',
              backgroundColor: '#fff',
              borderRadius: '8px',
              boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
            }}
          >
            <QRCodeSVG
              id="qr-code-svg"
              value={qrData}
              size={300}
              level="H"
              includeMargin={true}
            />
          </div>
        )}
        <div style={{ marginTop: '20px' }}>
          <p style={{ fontSize: '14px', color: '#666', marginBottom: '8px' }}>
            Quét mã QR này để điểm danh
          </p>
          <p style={{ fontSize: '12px', color: '#999' }}>
            Mã hoạt động: <strong>{activityId}</strong>
          </p>
          {expiresAt && (
            <p style={{ fontSize: '12px', color: '#999', marginTop: '4px' }}>
              Hết hạn: <strong>{new Date(expiresAt).toLocaleString('vi-VN')}</strong>
            </p>
          )}
        </div>
      </div>
    </Modal>
  );
};

export default QRCodeGenerator;
