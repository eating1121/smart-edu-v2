import React, { useState, useEffect, useCallback } from 'react';
import {
  Card, Table, Button, Modal, Form, Input, Select, Tag, Space, message,
  Popconfirm, Switch, Tooltip, Row, Col,
} from 'antd';
import {
  PlusOutlined, EditOutlined, DeleteOutlined, PushpinOutlined,
  PushpinFilled, BellOutlined,
} from '@ant-design/icons';
import PageHeader from '../../components/common/PageHeader';
import EmptyState from '../../components/common/EmptyState';
import announcementApi from '../../api/announcementApi';
import courseApi from '../../api/courseApi';
import { formatDate, fromNow } from '../../utils/date';

const { TextArea } = Input;
const { Option } = Select;

const SCOPE_OPTIONS = [
  { value: 'ALL', label: '全部学生' },
  { value: 'COURSE', label: '指定课程' },
  { value: 'GRADE', label: '指定年级' },
];

export default function TeacherAnnouncements() {
  const [loading, setLoading] = useState(false);
  const [announcements, setAnnouncements] = useState([]);
  const [courses, setCourses] = useState([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [selectedCourse, setSelectedCourse] = useState(null);
  const [form] = Form.useForm();

  const fetchAnnouncements = useCallback(async () => {
    setLoading(true);
    try {
      let data;
      if (!selectedCourse) {
        // No course filter → use global announcements endpoint
        const allRes = await announcementApi.getMyAnnouncements({ page: 1, size: 100 });
        data = allRes?.data?.content || allRes?.data || allRes || [];
      } else {
        const res = await announcementApi.getAnnouncements(selectedCourse, {});
        data = res?.data?.content || res?.data || res || [];
      }
      setAnnouncements(Array.isArray(data) ? data : []);
    } catch (err) {
      message.error(err.message || '获取通知列表失败');
    } finally {
      setLoading(false);
    }
  }, [selectedCourse]);

  const fetchCourses = useCallback(async () => {
    try {
      const res = await courseApi.getMyCourses({ page: 1, size: 100 });
      const data = res?.data?.content || res?.data || res || [];
      setCourses(Array.isArray(data) ? data : []);
    } catch {
      // silently fail
    }
  }, []);

  useEffect(() => {
    fetchAnnouncements();
    fetchCourses();
  }, [fetchAnnouncements, fetchCourses]);

  const handleCreate = () => {
    setEditingItem(null);
    form.resetFields();
    setModalOpen(true);
  };

  const handleEdit = (record) => {
    setEditingItem(record);
    form.setFieldsValue({
      title: record.title,
      content: record.content,
      scope: record.scope || 'ALL',
      courseId: record.courseId,
      pinned: record.pinned || false,
    });
    setModalOpen(true);
  };

  const handleDelete = async (record) => {
    try {
      if (!record.courseId) {
        message.error('无法确定通知所属课程');
        return;
      }
      await announcementApi.deleteAnnouncement(record.id);
      message.success('删除成功');
      fetchAnnouncements();
    } catch (err) {
      message.error(err.message || '删除失败');
    }
  };

  const handlePin = async (record) => {
    try {
      if (!record.courseId) {
        message.error('无法确定通知所属课程');
        return;
      }
      await announcementApi.updateAnnouncement(
        record.id,
        { pinned: !record.pinned }
      );
      message.success(record.pinned ? '已取消置顶' : '已置顶');
      fetchAnnouncements();
    } catch (err) {
      message.error(err.message || '操作失败');
    }
  };

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      setSubmitting(true);
      const payload = {
        title: values.title,
        content: values.content,
        scope: values.scope,
        pinned: values.pinned || false,
      };
      if (values.scope === 'COURSE') {
        payload.courseId = values.courseId;
      }

      if (editingItem) {
        const courseId = editingItem.courseId || selectedCourse;
        if (!courseId) {
          message.warning('无法确定通知所属课程');
          return;
        }
        await announcementApi.updateAnnouncement(editingItem.id, payload);
        message.success('更新成功');
      } else {
        const targetCourse = values.scope === 'COURSE' ? values.courseId : selectedCourse || courses[0]?.id;
        if (!targetCourse) {
          message.warning('请先选择课程');
          return;
        }
        await announcementApi.createAnnouncement(targetCourse, payload);
        message.success('创建成功');
      }
      setModalOpen(false);
      fetchAnnouncements();
    } catch (err) {
      if (err.errorFields) return; // validation error
      message.error(err.message || '提交失败');
    } finally {
      setSubmitting(false);
    }
  };

  const columns = [
    {
      title: '标题',
      dataIndex: 'title',
      key: 'title',
      render: (text, record) => (
        <Space size={4}>
          {record.pinned && <PushpinFilled style={{ color: '#ff4d4f', fontSize: 14 }} />}
          <span style={{ fontWeight: record.pinned ? 600 : 400 }}>{text}</span>
        </Space>
      ),
    },
    {
      title: '范围',
      dataIndex: 'scope',
      key: 'scope',
      width: 100,
      render: (val) => (
        <Tag color={val === 'ALL' ? 'blue' : val === 'COURSE' ? 'green' : 'orange'}>
          {SCOPE_OPTIONS.find((o) => o.value === val)?.label || val}
        </Tag>
      ),
    },
    {
      title: '所属课程',
      dataIndex: 'courseName',
      key: 'courseName',
      width: 140,
      ellipsis: true,
      render: (val) => val || '-',
    },
    {
      title: '发布时间',
      dataIndex: 'createdAt',
      key: 'createdAt',
      width: 160,
      render: (val) => (
        <Tooltip title={formatDate(val)}>
          <span>{fromNow(val)}</span>
        </Tooltip>
      ),
    },
    {
      title: '操作',
      key: 'action',
      width: 150,
      render: (_, record) => (
        <Space size={4}>
          <Tooltip title={record.pinned ? '取消置顶' : '置顶'}>
            <Button
              type="text"
              size="small"
              icon={record.pinned ? <PushpinFilled style={{ color: '#ff4d4f' }} /> : <PushpinOutlined />}
              onClick={() => handlePin(record)}
            />
          </Tooltip>
          <Button
            type="text"
            size="small"
            icon={<EditOutlined />}
            onClick={() => handleEdit(record)}
          />
          <Popconfirm
            title="确定删除该通知？"
            onConfirm={() => handleDelete(record)}
          >
            <Button type="text" size="small" danger icon={<DeleteOutlined />} />
          </Popconfirm>
        </Space>
      ),
    },
  ];

  return (
    <div>
      <PageHeader
        title="通知管理"
        subtitle="发布和管理课程通知"
        extra={
          <Space>
            <Select
              allowClear
              placeholder="选择课程筛选"
              style={{ width: 200 }}
              value={selectedCourse}
              onChange={(val) => setSelectedCourse(val)}
            >
              {courses.map((c) => (
                <Option key={c.id} value={c.id}>{c.name}</Option>
              ))}
            </Select>
            <Button type="primary" icon={<PlusOutlined />} onClick={handleCreate}>
              发布通知
            </Button>
          </Space>
        }
      />

      <Card>
        {announcements.length === 0 && !loading ? (
          <EmptyState
            description="暂无通知"
            actionText="发布第一条通知"
            onAction={handleCreate}
          />
        ) : (
          <Table
            dataSource={announcements}
            columns={columns}
            rowKey="id"
            loading={loading}
            pagination={{
              showSizeChanger: true,
              showTotal: (total) => `共 ${total} 条`,
              defaultPageSize: 20,
            }}
          />
        )}
      </Card>

      {/* Create / Edit Modal */}
      <Modal
        title={editingItem ? '编辑通知' : '发布通知'}
        open={modalOpen}
        onOk={handleSubmit}
        onCancel={() => setModalOpen(false)}
        confirmLoading={submitting}
        width={720}
        destroyOnClose
      >
        <Form
          form={form}
          layout="vertical"
          initialValues={{
            scope: 'ALL',
            pinned: false,
          }}
        >
          <Form.Item
            name="title"
            label="通知标题"
            rules={[{ required: true, message: '请输入通知标题' }]}
          >
            <Input placeholder="请输入通知标题" maxLength={100} showCount />
          </Form.Item>

          <Form.Item
            name="content"
            label="通知内容"
            rules={[{ required: true, message: '请输入通知内容' }]}
          >
            <TextArea
              rows={8}
              placeholder="请输入通知内容，支持 Markdown 格式..."
            />
          </Form.Item>

          <Row gutter={16}>
            <Col span={12}>
              <Form.Item name="scope" label="发送范围">
                <Select>
                  {SCOPE_OPTIONS.map((o) => (
                    <Option key={o.value} value={o.value}>{o.label}</Option>
                  ))}
                </Select>
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                noStyle
                shouldUpdate={(prev, cur) => prev.scope !== cur.scope}
              >
                {({ getFieldValue }) =>
                  getFieldValue('scope') === 'COURSE' ? (
                    <Form.Item
                      name="courseId"
                      label="选择课程"
                      rules={[{ required: true, message: '请选择课程' }]}
                    >
                      <Select placeholder="请选择课程">
                        {courses.map((c) => (
                          <Option key={c.id} value={c.id}>{c.name}</Option>
                        ))}
                      </Select>
                    </Form.Item>
                  ) : null
                }
              </Form.Item>
            </Col>
          </Row>

          <Form.Item name="pinned" label="置顶" valuePropName="checked">
            <Switch />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
}
