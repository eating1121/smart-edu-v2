import React, { useState, useEffect, useCallback } from 'react';
import {
  Card, Table, Button, Space, message, Tag, Typography,
  Popconfirm, Modal, Form, Input, Select,
} from 'antd';
import {
  PlusOutlined, BookOutlined, EditOutlined, DeleteOutlined,
  ReloadOutlined,
} from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import PageHeader from '../../components/common/PageHeader';
import EmptyState from '../../components/common/EmptyState';
import Loading from '../../components/common/Loading';
import courseApi from '../../api/courseApi';
import { formatDate } from '../../utils/date';

const { Text } = Typography;
const { TextArea } = Input;
const { Option } = Select;

const COURSE_SUBJECTS = [
  { value: 'MATH', label: '数学' },
  { value: 'CHINESE', label: '语文' },
  { value: 'ENGLISH', label: '英语' },
  { value: 'PHYSICS', label: '物理' },
  { value: 'CHEMISTRY', label: '化学' },
  { value: 'BIOLOGY', label: '生物' },
  { value: 'HISTORY', label: '历史' },
  { value: 'GEOGRAPHY', label: '地理' },
  { value: 'POLITICS', label: '政治' },
  { value: 'MUSIC', label: '音乐' },
  { value: 'ART', label: '美术' },
  { value: 'PE', label: '体育' },
  { value: 'OTHER', label: '其他' },
];

const STATUS_MAP = {
  ACTIVE: { color: 'green', text: '进行中' },
  PENDING: { color: 'orange', text: '待开始' },
  FINISHED: { color: 'default', text: '已结束' },
};

export default function TeacherCourses() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [courses, setCourses] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, size: 20, total: 0 });
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [createLoading, setCreateLoading] = useState(false);
  const [form] = Form.useForm();

  const fetchCourses = useCallback(async () => {
    setLoading(true);
    try {
      const res = await courseApi.getMyCourses({ page: pagination.page, size: pagination.size });
      const data = res?.data;
      if (data) {
        setCourses(Array.isArray(data.content) ? data.content : Array.isArray(data) ? data : []);
        setPagination((prev) => ({
          ...prev,
          total: data.totalElements ?? data.total ?? 0,
        }));
      } else {
        setCourses(Array.isArray(res) ? res : []);
      }
    } catch (err) {
      message.error(err.message || '获取课程列表失败');
    } finally {
      setLoading(false);
    }
  }, [pagination.page, pagination.size]);

  useEffect(() => {
    fetchCourses();
  }, [fetchCourses]);

  const handleCreate = async (values) => {
    setCreateLoading(true);
    try {
      await courseApi.createCourse(values);
      message.success('课程创建成功');
      setCreateModalOpen(false);
      form.resetFields();
      setPagination((prev) => ({ ...prev, page: 1 }));
      fetchCourses();
    } catch (err) {
      message.error(err.message || '创建课程失败');
    } finally {
      setCreateLoading(false);
    }
  };

  const handleDelete = async (courseId) => {
    try {
      await courseApi.deleteCourse(courseId);
      message.success('删除成功');
      fetchCourses();
    } catch (err) {
      message.error(err.message || '删除失败');
    }
  };

  const columns = [
    {
      title: '课程名称',
      dataIndex: 'name',
      key: 'name',
      render: (text, record) => (
        <a onClick={() => navigate(`/teacher/courses/${record.id}`)}>
          <Space>
            <BookOutlined />
            {text}
          </Space>
        </a>
      ),
    },
    {
      title: '科目',
      dataIndex: 'subject',
      key: 'subject',
      width: 100,
      render: (val) => {
        const subj = COURSE_SUBJECTS.find((s) => s.value === val);
        return subj?.label || val || '-';
      },
    },
    {
      title: '学生数',
      dataIndex: 'studentCount',
      key: 'studentCount',
      width: 80,
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      width: 90,
      render: (val) => {
        const info = STATUS_MAP[val] || { color: 'default', text: val || '未知' };
        return <Tag color={info.color}>{info.text}</Tag>;
      },
    },
    {
      title: '创建时间',
      dataIndex: 'createdAt',
      key: 'createdAt',
      width: 160,
      render: (val) => <Text type="secondary">{formatDate(val)}</Text>,
    },
    {
      title: '操作',
      key: 'action',
      width: 120,
      render: (_, record) => (
        <Space>
          <Button
            type="text"
            size="small"
            icon={<EditOutlined />}
            onClick={() => navigate(`/teacher/courses/${record.id}/edit`)}
          >
            编辑
          </Button>
          <Popconfirm
            title="确定删除该课程？"
            description="删除后相关数据将不可恢复"
            onConfirm={() => handleDelete(record.id)}
          >
            <Button type="text" size="small" danger icon={<DeleteOutlined />}>
              删除
            </Button>
          </Popconfirm>
        </Space>
      ),
    },
  ];

  return (
    <div>
      <PageHeader
        title="课程管理"
        subtitle="管理您所教授的课程"
        extra={
          <Space>
            <Button icon={<ReloadOutlined />} onClick={fetchCourses}>
              刷新
            </Button>
            <Button
              type="primary"
              icon={<PlusOutlined />}
              onClick={() => setCreateModalOpen(true)}
            >
              创建课程
            </Button>
          </Space>
        }
      />

      <Card>
        {courses.length === 0 && !loading ? (
          <EmptyState
            description="暂无课程，点击上方按钮创建"
            actionText="创建课程"
            onAction={() => setCreateModalOpen(true)}
          />
        ) : (
          <Table
            dataSource={courses}
            columns={columns}
            rowKey="id"
            loading={loading}
            pagination={{
              current: pagination.page,
              pageSize: pagination.size,
              total: pagination.total,
              showSizeChanger: true,
              showTotal: (total) => `共 ${total} 门课程`,
              onChange: (page, size) => setPagination((prev) => ({ ...prev, page, size })),
            }}
          />
        )}
      </Card>

      {/* Create Course Modal */}
      <Modal
        title="创建课程"
        open={createModalOpen}
        onCancel={() => {
          setCreateModalOpen(false);
          form.resetFields();
        }}
        onOk={() => form.submit()}
        confirmLoading={createLoading}
        destroyOnClose
      >
        <Form
          form={form}
          layout="vertical"
          onFinish={handleCreate}
          autoComplete="off"
        >
          <Form.Item
            name="name"
            label="课程名称"
            rules={[{ required: true, message: '请输入课程名称' }]}
          >
            <Input placeholder="例如：高等数学（上）" maxLength={100} />
          </Form.Item>
          <Form.Item
            name="subject"
            label="科目"
            rules={[{ required: true, message: '请选择科目' }]}
          >
            <Select placeholder="选择科目">
              {COURSE_SUBJECTS.map((s) => (
                <Option key={s.value} value={s.value}>{s.label}</Option>
              ))}
            </Select>
          </Form.Item>
          <Form.Item name="description" label="课程描述">
            <TextArea
              placeholder="简要描述课程内容..."
              rows={4}
              maxLength={500}
              showCount
            />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
}
