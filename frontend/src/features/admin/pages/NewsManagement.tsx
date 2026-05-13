import {
  DeleteOutlined,
  EditOutlined,
  LinkOutlined,
  PlusOutlined,
  ReadOutlined,
  ReloadOutlined,
  SearchOutlined,
  UploadOutlined,
} from '@ant-design/icons';
import {
  Button,
  Card,
  Form,
  Image,
  Input,
  message,
  Modal,
  Popconfirm,
  Space,
  Switch,
  Table,
  Tag,
  Upload,
} from 'antd';
import type { ColumnsType } from 'antd/es/table';
import React, { useEffect, useMemo, useState } from 'react';
import { newsService } from '../../../services/api/news.service';
import type { NewsFormValues, NewsItem } from '../../../app-types/news';

const NewsManagement: React.FC = () => {
  const [items, setItems] = useState<NewsItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<NewsItem | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [previewUrl, setPreviewUrl] = useState<string>('');
  const [searchText, setSearchText] = useState('');
  const [form] = Form.useForm<NewsFormValues>();

  const loadNews = async () => {
    try {
      setLoading(true);
      const data = await newsService.getAll();
      setItems(data);
    } catch {
      message.error('Không thể tải danh sách tin tức');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadNews();
  }, []);

  const filteredItems = useMemo(() => {
    const keyword = searchText.trim().toLowerCase();
    if (!keyword) return items;
    return items.filter(
      (item) => item.title.toLowerCase().includes(keyword) || item.article_url.toLowerCase().includes(keyword),
    );
  }, [items, searchText]);

  const openCreate = () => {
    setEditing(null);
    setPreviewUrl('');
    form.resetFields();
    form.setFieldsValue({ status: true });
    setOpen(true);
  };

  const openEdit = (record: NewsItem) => {
    setEditing(record);
    setPreviewUrl(record.image_url || '');
    form.setFieldsValue({
      title: record.title,
      article_url: record.article_url,
      image_url: record.image_url,
      status: record.status ?? true,
    });
    setOpen(true);
  };

  const handleUpload = async (file: File) => {
    const tempUrl = URL.createObjectURL(file);
    setPreviewUrl(tempUrl);

    try {
      const url = await newsService.uploadImage(file);
      if (!url) throw new Error('Upload ảnh thất bại');
      form.setFieldValue('image_url', url);
      setPreviewUrl(url);
      message.success('Upload ảnh thành công');
    } catch {
      message.error('Upload ảnh thất bại');
    }
    return false;
  };

  const onSubmit = async () => {
    try {
      const values = await form.validateFields();
      setSubmitting(true);
      if (editing) {
        await newsService.update(editing.id, values);
        message.success('Cập nhật tin tức thành công');
      } else {
        await newsService.create(values);
        message.success('Thêm tin tức thành công');
      }
      setOpen(false);
      loadNews();
    } catch (error) {
      if (error instanceof Error) message.error(error.message);
    } finally {
      setSubmitting(false);
    }
  };

  const onDelete = async (id: number) => {
    try {
      await newsService.delete(id);
      message.success('Xóa tin tức thành công');
      loadNews();
    } catch {
      message.error('Xóa tin tức thất bại');
    }
  };

  const actionBtnStyle = {
    borderRadius: 10,
    width: 34,
    height: 34,
    padding: 0,
  };

  const columns: ColumnsType<NewsItem> = [
    {
      title: 'Ảnh',
      dataIndex: 'image_url',
      key: 'image_url',
      width: 140,
      render: (url?: string) =>
        url ? (
          <Image src={url} width={100} height={60} style={{ objectFit: 'cover', borderRadius: 6 }} />
        ) : (
          <Tag>Không ảnh</Tag>
        ),
    },
    { title: 'Tiêu đề', dataIndex: 'title', key: 'title' },
    {
      title: 'Link bài viết',
      dataIndex: 'article_url',
      key: 'article_url',
      render: (url: string) => (
        <a href={url} target="_blank" rel="noreferrer">
          <Space>
            <LinkOutlined />
            Mở link
          </Space>
        </a>
      ),
    },
    {
      title: 'Trạng thái',
      dataIndex: 'status',
      key: 'status',
      width: 120,
      render: (status?: boolean) => (status ? <Tag color="green">Hiển thị</Tag> : <Tag color="red">Ẩn</Tag>),
    },
    {
      title: 'Hành động',
      key: 'action',
      width: 140,
      render: (_, record) => (
        <Space>
          <Button
            icon={<EditOutlined />}
            onClick={() => openEdit(record)}
            style={{ ...actionBtnStyle, borderColor: '#fa8c16', color: '#fa8c16' }}
          />
          <Popconfirm title="Xóa tin tức này?" onConfirm={() => onDelete(record.id)} okText="Xóa" cancelText="Hủy">
            <Button
              danger
              icon={<DeleteOutlined />}
              style={{
                ...actionBtnStyle,
                background: '#ff4d4f',
                borderColor: '#ff4d4f',
                color: '#fff',
              }}
            />
          </Popconfirm>
        </Space>
      ),
    },
  ];

  return (
    <div>
      <Card
        title={
          <Space>
            <ReadOutlined style={{ fontSize: 20 }} />
            <span style={{ fontSize: 18, fontWeight: 600 }}>Quản lý tin tức</span>
          </Space>
        }
        extra={
          <Space>
            <Space.Compact style={{ width: 280 }}>
              <Input
                placeholder="Tìm kiếm theo tên, mã..."
                value={searchText}
                onChange={(e) => setSearchText(e.target.value)}
                allowClear
              />
              <Button type="primary" icon={<SearchOutlined />} />
            </Space.Compact>

            <Button icon={<ReloadOutlined />} onClick={loadNews} loading={loading}>
              Tải lại
            </Button>
            <Button type="primary" icon={<PlusOutlined />} onClick={openCreate}>
              Thêm tin tức
            </Button>
          </Space>
        }
      >
        <Table rowKey="id" columns={columns} dataSource={filteredItems} loading={loading} />
      </Card>

      <Modal
        title={editing ? 'Cập nhật tin tức' : 'Thêm tin tức'}
        open={open}
        onOk={onSubmit}
        onCancel={() => setOpen(false)}
        confirmLoading={submitting}
        okText={editing ? 'Cập nhật' : 'Tạo mới'}
      >
        <Form form={form} layout="vertical" initialValues={{ status: true }}>
          <Form.Item name="title" label="Tiêu đề" rules={[{ required: true, message: 'Nhập tiêu đề' }]}>
            <Input placeholder="Nhập tiêu đề tin tức" />
          </Form.Item>

          <Form.Item
            name="article_url"
            label="Link bài viết"
            rules={[
              { required: true, message: 'Nhập link bài viết' },
              { type: 'url', message: 'Link không hợp lệ' },
            ]}
          >
            <Input placeholder="https://..." />
          </Form.Item>

          <Form.Item name="image_url" label="Ảnh (URL local sau khi upload)">
            <Input placeholder="URL ảnh" />
          </Form.Item>

          <Upload beforeUpload={(file) => handleUpload(file)} showUploadList={false} accept="image/*">
            <Button icon={<UploadOutlined />}>Upload ảnh từ máy</Button>
          </Upload>

          {previewUrl ? (
            <div style={{ marginTop: 12 }}>
              <Image src={previewUrl} alt="preview" width={220} style={{ borderRadius: 8 }} />
            </div>
          ) : null}

          <Form.Item name="status" label="Hiển thị" valuePropName="checked" style={{ marginTop: 16 }}>
            <Switch />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default NewsManagement;
