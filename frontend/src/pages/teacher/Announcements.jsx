import React, { useState, useEffect, useCallback, useMemo } from 'react';
import {
  Table, Button, Modal, Form, Input, Select, Space, message,
  Popconfirm, Switch, Row, Col, DatePicker, Tooltip,
} from 'antd';
import {
  EditOutlined, DeleteOutlined, PushpinOutlined, PushpinFilled,
  SoundOutlined, UnorderedListOutlined, SendOutlined, EyeOutlined,
  CloseOutlined, HistoryOutlined,
} from '@ant-design/icons';
import dayjs from 'dayjs';
import EmptyState from '../../components/common/EmptyState';
import announcementApi from '../../api/announcementApi';
import courseApi from '../../api/courseApi';
import { formatDate } from '../../utils/date';
import './Announcements.css';

const { TextArea } = Input;
const { Option } = Select;

const PUSH_MODE_OPTIONS = [
  { value: 'immediate', label: '立即推送' },
  { value: 'scheduled', label: '定时推送' },
];

function getCourseCode(course) {
  return course?.subject || (course?.id ? `SE-${course.id}` : '');
}

function getPublishedAt(item) {
  return item?.publishedAt || item?.createdAt;
}

function isScheduledItem(item) {
  if (!item?.publishedAt || !item?.createdAt) return false;
  return dayjs(item.publishedAt).diff(dayjs(item.createdAt), 'minute') > 1;
}

function sortAnnouncements(list) {
  return [...list].sort((a, b) => {
    const pinA = a.pinned ? 1 : 0;
    const pinB = b.pinned ? 1 : 0;
    if (pinB !== pinA) return pinB - pinA;
    const ta = new Date(getPublishedAt(a)).getTime();
    const tb = new Date(getPublishedAt(b)).getTime();
    return tb - ta;
  });
}

function buildPublishedAt(values) {
  if (values.pushMode === 'scheduled' && values.scheduledAt) {
    return dayjs(values.scheduledAt).toISOString();
  }
  return dayjs().toISOString();
}

export default function TeacherAnnouncements() {
  const [loading, setLoading] = useState(false);
  const [announcements, setAnnouncements] = useState([]);
  const [courses, setCourses] = useState([]);
  const [editingItem, setEditingItem] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [previewContent, setPreviewContent] = useState(null);
  const [historyOpen, setHistoryOpen] = useState(false);
  const [historyCourseFilter, setHistoryCourseFilter] = useState(null);
  const [form] = Form.useForm();
  const pushMode = Form.useWatch('pushMode', form);

  const fetchAnnouncements = useCallback(async () => {
    setLoading(true);
    try {
      const allRes = await announcementApi.getMyAnnouncements({ page: 1, size: 100 });
      const data = allRes?.data?.content || allRes?.data || allRes || [];
      setAnnouncements(Array.isArray(data) ? data : []);
    } catch (err) {
      message.error(err.message || '获取通知列表失败');
    } finally {
      setLoading(false);
    }
  }, []);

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

  const enrichedAnnouncements = useMemo(() => {
    const list = announcements.map((item) => {
      const course = courses.find((c) => c.id === item.courseId);
      return {
        ...item,
        courseName: course?.name || item.courseName || '—',
        courseCode: getCourseCode(course),
        pinned: item.isPinned ?? item.pinned ?? false,
        publishedAt: getPublishedAt(item),
      };
    });
    return sortAnnouncements(list);
  }, [announcements, courses]);

  const recentAnnouncements = useMemo(
    () => enrichedAnnouncements.slice(0, 8),
    [enrichedAnnouncements],
  );

  const filteredHistory = useMemo(() => {
    if (!historyCourseFilter) return enrichedAnnouncements;
    return enrichedAnnouncements.filter((a) => a.courseId === historyCourseFilter);
  }, [enrichedAnnouncements, historyCourseFilter]);

  const resetForm = () => {
    form.resetFields();
    setEditingItem(null);
    form.setFieldsValue({ pushMode: 'immediate', pinned: false });
  };

  const handleEdit = (record) => {
    setEditingItem(record);
    const scheduled = isScheduledItem(record);
    const published = dayjs(getPublishedAt(record));
    form.setFieldsValue({
      title: record.title,
      content: record.content,
      courseId: record.courseId,
      pushMode: scheduled ? 'scheduled' : 'immediate',
      scheduledAt: scheduled ? published : null,
      pinned: record.pinned || false,
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDelete = async (record) => {
    try {
      await announcementApi.deleteAnnouncement(record.id);
      message.success('删除成功');
      if (editingItem?.id === record.id) resetForm();
      fetchAnnouncements();
    } catch (err) {
      message.error(err.message || '删除失败');
    }
  };

  const handlePin = async (record) => {
    try {
      await announcementApi.updateAnnouncement(record.id, { pinned: !record.pinned });
      message.success(record.pinned ? '已取消置顶' : '已置顶');
      fetchAnnouncements();
    } catch (err) {
      message.error(err.message || '操作失败');
    }
  };

  const handlePreview = async () => {
    try {
      const values = await form.validateFields(['title', 'content', 'courseId']);
      const course = courses.find((c) => c.id === values.courseId);
      setPreviewContent({
        title: values.title,
        content: values.content,
        courseName: course?.name,
        courseCode: getCourseCode(course),
        publishedAt: values.pushMode === 'scheduled' && values.scheduledAt
          ? dayjs(values.scheduledAt).toISOString()
          : dayjs().toISOString(),
        isPending: values.pushMode === 'scheduled' && values.scheduledAt
          ? dayjs(values.scheduledAt).isAfter(dayjs())
          : false,
      });
      setPreviewOpen(true);
    } catch {
      message.warning('请先填写标题、内容和课程后再预览');
    }
  };

  const handleView = (record) => {
    setPreviewContent({
      title: record.title,
      content: record.content,
      courseName: record.courseName,
      courseCode: record.courseCode,
      publishedAt: getPublishedAt(record),
      isPending: dayjs(getPublishedAt(record)).isAfter(dayjs()),
    });
    setPreviewOpen(true);
  };

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      setSubmitting(true);

      if (values.pushMode === 'scheduled' && !values.scheduledAt) {
        message.warning('请选择推送时间');
        setSubmitting(false);
        return;
      }

      const payload = {
        title: values.title,
        content: values.content,
        scope: 'COURSE',
        pinned: values.pinned || false,
        courseId: values.courseId,
        publishedAt: buildPublishedAt(values),
      };

      if (values.pushMode === 'scheduled' && values.scheduledAt) {
        if (dayjs(values.scheduledAt).isBefore(dayjs())) {
          message.warning('定时推送时间不能早于当前时间');
          setSubmitting(false);
          return;
        }
      }

      if (editingItem) {
        await announcementApi.updateAnnouncement(editingItem.id, payload);
        message.success('更新成功');
      } else {
        if (!values.courseId) {
          message.warning('请选择课程');
          return;
        }
        await announcementApi.createAnnouncement(values.courseId, payload);
        if (values.pushMode === 'scheduled') {
          message.success(`通知已创建，将于 ${dayjs(values.scheduledAt).format('YYYY/MM/DD HH:mm')} 推送`);
        } else {
          message.success('发布成功');
        }
      }

      resetForm();
      fetchAnnouncements();
    } catch (err) {
      if (err.errorFields) return;
      message.error(err.message || '提交失败');
    } finally {
      setSubmitting(false);
    }
  };

  const buildColumns = () => [
    {
      title: '标题',
      dataIndex: 'title',
      key: 'title',
      ellipsis: true,
      render: (text, record) => (
        <Space size={4}>
          {record.pinned && (
            <PushpinFilled style={{ color: '#ff4d4f', fontSize: 12 }} title="已置顶" />
          )}
          <span style={{ fontWeight: record.pinned ? 600 : 400 }}>{text}</span>
        </Space>
      ),
    },
    {
      title: '发布时间',
      dataIndex: 'publishedAt',
      key: 'publishedAt',
      width: 140,
      render: (val) => formatDate(val, 'YYYY/M/D HH:mm'),
    },
    {
      title: '课程',
      key: 'course',
      width: 130,
      render: (_, record) => (
        <span className="course-tag">
          <span className="course-name">{record.courseName}</span>
          {record.courseCode && <span className="course-code">{record.courseCode}</span>}
        </span>
      ),
    },
    {
      title: '状态',
      key: 'status',
      width: 90,
      render: (_, record) => {
        const pending = dayjs(getPublishedAt(record)).isAfter(dayjs());
        return pending
          ? <span className="status-pending">待推送</span>
          : <span className="status-pushed">已推送</span>;
      },
    },
    {
      title: '操作',
      key: 'action',
      width: 160,
      render: (_, record) => (
        <Space size={4}>
          <Tooltip title={record.pinned ? '取消置顶' : '置顶'}>
            <Button
              type="default"
              size="small"
              icon={record.pinned
                ? <PushpinFilled style={{ color: '#faad14' }} />
                : <PushpinOutlined />}
              className={record.pinned ? 'action-btn-pin active' : 'action-btn-pin'}
              onClick={() => handlePin(record)}
            />
          </Tooltip>
          <Button
            type="default"
            size="small"
            icon={<EyeOutlined />}
            className="action-btn-view"
            onClick={() => handleView(record)}
          />
          <Button
            type="default"
            size="small"
            icon={<EditOutlined />}
            className="action-btn-edit"
            onClick={() => handleEdit(record)}
          />
          <Popconfirm title="确定删除该通知？" onConfirm={() => handleDelete(record)}>
            <Button type="default" size="small" danger icon={<DeleteOutlined />} />
          </Popconfirm>
        </Space>
      ),
    },
  ];

  return (
    <div className="announcements-page">
      <div className="page-header">
        <h1 className="page-title">发布通知</h1>
        <Button
          className="btn-history"
          type="primary"
          icon={<HistoryOutlined />}
          onClick={() => setHistoryOpen(true)}
        >
          历史通知
        </Button>
      </div>

      <Row gutter={20} align="stretch">
        <Col xs={24} lg={11}>
          <div className="panel-card">
            <div className="panel-head">
              <SoundOutlined className="panel-head-icon" />
              发布新通知
            </div>
            <div className="panel-body">
              {editingItem && (
                <div className="edit-hint">
                  <span>正在编辑：{editingItem.title}</span>
                  <Button type="link" size="small" onClick={resetForm}>取消编辑</Button>
                </div>
              )}

              <Form
                form={form}
                layout="vertical"
                initialValues={{ pushMode: 'immediate', pinned: false }}
              >
                <Form.Item
                  name="title"
                  label={<span className="form-label">通知标题</span>}
                  rules={[{ required: true, message: '请输入通知标题' }]}
                >
                  <Input placeholder="提交考试成绩" maxLength={100} />
                </Form.Item>

                <Form.Item
                  name="content"
                  label={<span className="form-label">通知内容</span>}
                  rules={[{ required: true, message: '请输入通知内容' }]}
                >
                  <TextArea rows={6} placeholder="请输入通知详细内容..." />
                </Form.Item>

                <Form.Item
                  name="courseId"
                  label={<span className="form-label form-label-required">选择课程</span>}
                  rules={[{ required: true, message: '请选择课程' }]}
                >
                  <Select placeholder="请选择课程" showSearch>
                    {courses.map((c) => (
                      <Option key={c.id} value={c.id}>{c.name}</Option>
                    ))}
                  </Select>
                </Form.Item>

                <Row gutter={12}>
                  <Col span={12}>
                    <Form.Item
                      name="pushMode"
                      label={<span className="form-label">推送时间</span>}
                    >
                      <Select>
                        {PUSH_MODE_OPTIONS.map((o) => (
                          <Option key={o.value} value={o.value}>{o.label}</Option>
                        ))}
                      </Select>
                    </Form.Item>
                  </Col>
                  <Col span={12}>
                    <Form.Item
                      name="scheduledAt"
                      label={<span className="form-label">选择推送时间</span>}
                    >
                      <DatePicker
                        showTime
                        style={{ width: '100%' }}
                        format="YYYY/MM/DD HH:mm"
                        placeholder="yyyy/mm/dd --:--"
                        disabled={pushMode !== 'scheduled'}
                      />
                    </Form.Item>
                  </Col>
                </Row>

                {editingItem && (
                  <Form.Item name="pinned" label="置顶" valuePropName="checked">
                    <Switch />
                  </Form.Item>
                )}

                <div className="form-actions">
                  <Button
                    className="btn-publish"
                    type="primary"
                    icon={<SendOutlined />}
                    loading={submitting}
                    onClick={handleSubmit}
                  >
                    {editingItem ? '保存修改' : '发布通知'}
                  </Button>
                  <Button
                    className="btn-preview"
                    icon={<EyeOutlined />}
                    onClick={handlePreview}
                  >
                    预览
                  </Button>
                  <Button
                    className="btn-clear"
                    icon={<CloseOutlined />}
                    onClick={resetForm}
                  >
                    清空
                  </Button>
                </div>
              </Form>
            </div>
          </div>
        </Col>

        <Col xs={24} lg={13}>
          <div className="panel-card">
            <div className="panel-head">
              <UnorderedListOutlined className="panel-head-icon" />
              最近发布的通知
            </div>
            <div className="panel-body" style={{ paddingTop: 12 }}>
              {recentAnnouncements.length === 0 && !loading ? (
                <EmptyState description="暂无通知，请在左侧发布第一条通知" />
              ) : (
                <Table
                  dataSource={recentAnnouncements}
                  columns={buildColumns()}
                  rowKey="id"
                  loading={loading}
                  pagination={false}
                  size="middle"
                  scroll={{ x: 600 }}
                />
              )}
            </div>
          </div>
        </Col>
      </Row>

      <div className="page-footer">
        © 2025 智囊 SmartEdu - 教学实训智能体软件 | 基于 DeepSeek 大模型
      </div>

      <Modal
        title="通知预览"
        open={previewOpen}
        onCancel={() => setPreviewOpen(false)}
        footer={<Button onClick={() => setPreviewOpen(false)}>关闭</Button>}
        width={640}
      >
        {previewContent ? (
          <Space direction="vertical" size="middle" style={{ width: '100%' }}>
            <div><strong>标题：</strong>{previewContent.title}</div>
            {(previewContent.courseName) && (
              <div>
                <strong>课程：</strong>
                {previewContent.courseName}
                {previewContent.courseCode ? ` (${previewContent.courseCode})` : ''}
              </div>
            )}
            {previewContent.publishedAt && (
              <div>
                <strong>发布时间：</strong>
                {formatDate(previewContent.publishedAt, 'YYYY/M/D HH:mm')}
                {previewContent.isPending && (
                  <span className="status-pending" style={{ marginLeft: 8 }}>待推送</span>
                )}
              </div>
            )}
            <div style={{ whiteSpace: 'pre-wrap', lineHeight: 1.8, color: '#595959' }}>
              {previewContent.content}
            </div>
          </Space>
        ) : (
          <EmptyState description="暂无内容" />
        )}
      </Modal>

      <Modal
        title={
          <Space>
            <HistoryOutlined />
            历史通知
          </Space>
        }
        open={historyOpen}
        onCancel={() => setHistoryOpen(false)}
        footer={null}
        width={900}
        destroyOnClose
      >
        <div style={{ marginBottom: 16 }}>
          <Select
            allowClear
            placeholder="按课程筛选"
            style={{ width: 220 }}
            value={historyCourseFilter}
            onChange={setHistoryCourseFilter}
          >
            {courses.map((c) => (
              <Option key={c.id} value={c.id}>{c.name}</Option>
            ))}
          </Select>
        </div>
        <Table
          dataSource={filteredHistory}
          columns={buildColumns()}
          rowKey="id"
          loading={loading}
          pagination={{
            showSizeChanger: true,
            showTotal: (total) => `共 ${total} 条`,
            defaultPageSize: 10,
          }}
          scroll={{ x: 700 }}
        />
      </Modal>
    </div>
  );
}
