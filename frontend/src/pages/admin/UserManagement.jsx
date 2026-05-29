import React, { useState, useEffect, useCallback } from 'react';
import {
  Table, Card, Input, Select, Button, Modal, Form, Tag, DatePicker,
  message, Popconfirm, Space, Row, Col, notification,
} from 'antd';
import {
  TeamOutlined, UserOutlined, UserSwitchOutlined, IdcardOutlined,
  ReloadOutlined, UserAddOutlined, BellOutlined,
  EditOutlined, DeleteOutlined, DownloadOutlined, ExclamationCircleOutlined,
} from '@ant-design/icons';
import userApi from '../../api/userApi';
import monitorApi from '../../api/monitorApi';
import announcementApi from '../../api/announcementApi';
import { ROLES, ROLE_LABELS } from '../../utils/constants';

const { Option } = Select;
const { TextArea } = Input;

const ROLE_COLORS = {
  ADMIN: 'red',
  TEACHER: 'blue',
  STUDENT: 'green',
};

const ROLE_OPTIONS = [
  { label: '全部', value: undefined },
  { label: ROLE_LABELS.ADMIN, value: ROLES.ADMIN },
  { label: ROLE_LABELS.TEACHER, value: ROLES.TEACHER },
  { label: ROLE_LABELS.STUDENT, value: ROLES.STUDENT },
];

const NOTIFY_TARGET_OPTIONS = [
  { label: '全部用户', value: 'ALL' },
  { label: '教师', value: 'TEACHER' },
  { label: '学生', value: 'STUDENT' },
];

const STAT_CARDS = [
  { title: '总用户数', key: 'totalUsers', icon: <TeamOutlined />, color: 'blue' },
  { title: '活跃用户', key: 'activeUsers', icon: <UserOutlined />, color: 'green' },
  { title: '教师用户', key: 'teacherCount', fallbackKey: 'totalTeachers', icon: <UserSwitchOutlined />, color: 'blue' },
  { title: '学生用户', key: 'studentCount', fallbackKey: 'totalStudents', icon: <IdcardOutlined />, color: 'green' },
];

// ── Main Component ──
export default function UserManagement() {
  // ── Data state ──
  const [users, setUsers] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(false);
  const [statsLoading, setStatsLoading] = useState(false);
  const [error, setError] = useState(null);

  // ── Pagination ──
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);
  const [totalElements, setTotalElements] = useState(0);

  // ── Filters ──
  const [keyword, setKeyword] = useState('');
  const [roleFilter, setRoleFilter] = useState(undefined);

  // ── Selection ──
  const [selectedRowKeys, setSelectedRowKeys] = useState([]);

  // ── Modals ──
  const [userModalVisible, setUserModalVisible] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [userModalLoading, setUserModalLoading] = useState(false);
  const [userForm] = Form.useForm();

  const [noticeModalVisible, setNoticeModalVisible] = useState(false);
  const [noticeLoading, setNoticeLoading] = useState(false);
  const [noticeForm] = Form.useForm();

  // ── Fetch stats ──
  const fetchStats = useCallback(async () => {
    setStatsLoading(true);
    try {
      const res = await monitorApi.getAdminDashboard();
      const d = res.data || res;
      setStats(d);
    } catch (err) {
      // handled by interceptor
    } finally {
      setStatsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchStats();
  }, [fetchStats]);

  // ── Fetch users ──
  const fetchUsers = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = {
        page,
        size: pageSize,
        ...(keyword && { keyword }),
        ...(roleFilter && { role: roleFilter }),
      };
      const res = await userApi.getUsers(params);
      const d = res.data || res;
      setUsers(d.content || []);
      setTotalElements(d.totalElements || 0);
    } catch (err) {
      setError(err.message || '加载用户列表失败');
    } finally {
      setLoading(false);
    }
  }, [page, pageSize, keyword, roleFilter]);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  // ── Reset page when filters change ──
  const handleSearch = (value) => {
    setKeyword(value || '');
    setPage(1);
  };

  const handleReset = () => {
    setKeyword('');
    setRoleFilter(undefined);
    setPage(1);
  };

  // ── Table pagination handler ──
  const handleTableChange = (pag) => {
    setPage(pag.current);
    setPageSize(pag.pageSize);
  };

  // ── User CRUD ──
  const openCreateModal = () => {
    setEditingUser(null);
    userForm.resetFields();
    setUserModalVisible(true);
  };

  const openEditModal = (record) => {
    setEditingUser(record);
    userForm.setFieldsValue({
      username: record.username,
      password: undefined,
      confirmPassword: undefined,
      role: record.role,
    });
    setUserModalVisible(true);
  };

  const handleUserModalOk = async () => {
    try {
      const values = await userForm.validateFields();
      if (values.password && values.password !== values.confirmPassword) {
        message.error('两次输入的密码不一致');
        return;
      }
      setUserModalLoading(true);
      if (editingUser) {
        const userId = editingUser.userId || editingUser.id;
        const { confirmPassword, ...updateData } = values;
        if (!updateData.password) {
          delete updateData.password;
        }
        await userApi.updateUser(userId, updateData);
        message.success('用户更新成功');
      } else {
        const { confirmPassword, ...createData } = values;
        await userApi.createUser(createData);
        message.success('用户创建成功');
      }
      setUserModalVisible(false);
      fetchUsers();
      fetchStats();
    } catch (err) {
      if (err.errorFields) return;
    } finally {
      setUserModalLoading(false);
    }
  };

  const handleDelete = async (userId) => {
    try {
      await userApi.deleteUser(userId);
      message.success('用户已删除');
      fetchUsers();
      fetchStats();
    } catch (err) {
      // interceptor handles
    }
  };

  // ── Batch operations ──
  const handleBatchDelete = () => {
    Modal.confirm({
      title: '确认批量删除',
      icon: <ExclamationCircleOutlined />,
      content: `确定要删除选中的 ${selectedRowKeys.length} 个用户吗？此操作不可撤销。`,
      okText: '确认删除',
      okType: 'danger',
      cancelText: '取消',
      onOk: async () => {
        try {
          await Promise.all(selectedRowKeys.map((id) => userApi.deleteUser(id)));
          message.success(`已成功删除 ${selectedRowKeys.length} 个用户`);
          setSelectedRowKeys([]);
          fetchUsers();
          fetchStats();
        } catch (err) {
          // interceptor handles
        }
      },
    });
  };

  const handleBatchRoleChange = () => {
    let newRole = null;
    Modal.confirm({
      title: '批量修改角色',
      icon: <UserSwitchOutlined />,
      content: (
        <div style={{ marginTop: 16 }}>
          <div style={{ marginBottom: 8, color: '#666' }}>
            将选中的 {selectedRowKeys.length} 个用户角色修改为：
          </div>
          <Select
            style={{ width: '100%' }}
            placeholder="请选择新角色"
            onChange={(val) => { newRole = val; }}
          >
            <Option value={ROLES.ADMIN}>{ROLE_LABELS.ADMIN}</Option>
            <Option value={ROLES.TEACHER}>{ROLE_LABELS.TEACHER}</Option>
            <Option value={ROLES.STUDENT}>{ROLE_LABELS.STUDENT}</Option>
          </Select>
        </div>
      ),
      okText: '确认修改',
      onOk: async () => {
        if (!newRole) {
          message.warning('请选择要修改的角色');
          throw new Error('no role selected');
        }
        try {
          await Promise.all(
            selectedRowKeys.map((id) => userApi.updateUser(id, { role: newRole })),
          );
          message.success(`已成功修改 ${selectedRowKeys.length} 个用户的角色`);
          setSelectedRowKeys([]);
          fetchUsers();
        } catch (err) {
          // interceptor handles
        }
      },
    });
  };

  const handleExport = () => {
    const headers = ['用户名', '角色', '注册时间', '最后登录', '状态'];
    const rows = users.map((u) => [
      u.username,
      ROLE_LABELS[u.role] || u.role,
      u.createdAt ? new Date(u.createdAt).toLocaleString('zh-CN') : '',
      u.lastLoginAt ? new Date(u.lastLoginAt).toLocaleString('zh-CN') : '从未登录',
      u.status === 'ONLINE' ? '在线' : '离线',
    ]);
    const csvContent = [
      headers.join(','),
      ...rows.map((r) => r.map((v) => `"${v}"`).join(',')),
    ].join('\n');
    const BOM = '\uFEFF';
    const blob = new Blob([BOM + csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `用户数据_${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
    message.success('数据已导出');
  };

  // ── Publish Notice ──
  const openNoticeModal = () => {
    noticeForm.resetFields();
    setNoticeModalVisible(true);
  };

  const handleNoticeOk = async () => {
    try {
      const values = await noticeForm.validateFields();
      setNoticeLoading(true);
      await announcementApi.createAnnouncement('system', {
        title: values.title,
        content: values.content,
        targetRole: values.targetRole,
        scheduledAt: values.scheduledAt?.toISOString(),
      });
      notification.success({
        message: '通知发布成功',
        description: `通知「${values.title}」已成功发布。`,
      });
      setNoticeModalVisible(false);
    } catch (err) {
      if (err.errorFields) return;
      notification.error({
        message: '发布失败',
        description: err.message || '通知发布失败，请稍后重试。',
      });
    } finally {
      setNoticeLoading(false);
    }
  };

  // ── Table columns ──
  const columns = [
    {
      title: '用户名',
      dataIndex: 'username',
      key: 'username',
      width: 140,
      render: (text) => (
        <span style={{ fontWeight: 600 }}>{text}</span>
      ),
    },
    {
      title: '角色',
      dataIndex: 'role',
      key: 'role',
      width: 100,
      render: (role) => (
        <Tag color={ROLE_COLORS[role] || 'default'}>
          {ROLE_LABELS[role] || role}
        </Tag>
      ),
    },
    {
      title: '注册时间',
      dataIndex: 'createdAt',
      key: 'createdAt',
      width: 180,
      render: (val) => val
        ? new Date(val).toLocaleString('zh-CN', {
            year: 'numeric', month: '2-digit', day: '2-digit',
            hour: '2-digit', minute: '2-digit',
          })
        : '-',
    },
    {
      title: '最后登录',
      dataIndex: 'lastLoginAt',
      key: 'lastLoginAt',
      width: 180,
      render: (val) => val
        ? new Date(val).toLocaleString('zh-CN', {
            year: 'numeric', month: '2-digit', day: '2-digit',
            hour: '2-digit', minute: '2-digit',
          })
        : <span style={{ color: '#999' }}>从未登录</span>,
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      width: 80,
      render: (status) => (
        <Tag color={status === 'ONLINE' ? 'green' : 'default'}>
          {status === 'ONLINE' ? '在线' : '离线'}
        </Tag>
      ),
    },
    {
      title: '操作',
      key: 'action',
      width: 150,
      fixed: 'right',
      render: (_, record) => {
        const userId = record.userId || record.id;
        return (
          <Space size="small">
            <Button
              type="link"
              size="small"
              icon={<EditOutlined />}
              onClick={() => openEditModal(record)}
            >
              编辑
            </Button>
            <Popconfirm
              title="确认删除该用户？"
              description="删除后用户将无法登录，数据将被保留。"
              icon={<ExclamationCircleOutlined style={{ color: '#ff4d4f' }} />}
              onConfirm={() => handleDelete(userId)}
            >
              <Button type="link" size="small" danger icon={<DeleteOutlined />}>
                删除
              </Button>
            </Popconfirm>
          </Space>
        );
      },
    },
  ];

  // ── Row selection ──
  const rowSelection = {
    selectedRowKeys,
    onChange: (keys) => setSelectedRowKeys(keys),
  };

  // ── Resolve stat value ──
  const getStatValue = (card) => {
    if (!stats) return null;
    const val = stats[card.key];
    if (val !== undefined && val !== null) return val;
    if (card.fallbackKey) return stats[card.fallbackKey];
    return null;
  };

  // ── Render ──
  return (
    <div style={{ padding: 24 }}>
      {/* ── Page Title ── */}
      <div style={{ marginBottom: 24 }}>
        <h2 style={{ margin: 0, fontSize: 20, fontWeight: 700, color: '#1a1a2e' }}>
          用户管理
        </h2>
        <span style={{ fontSize: 14, color: '#666' }}>管理平台所有用户账号</span>
      </div>

      {/* ── Stats Cards ── */}
      <Row gutter={[16, 16]}>
        {STAT_CARDS.map((card) => (
          <Col xs={24} sm={12} lg={6} key={card.key}>
            <div className="admin-stat-card">
              <div className={`admin-stat-icon ${card.color}`}>
                {card.icon}
              </div>
              <div className="admin-stat-info">
                <div className="label">{card.title}</div>
                <div className="value">
                  {statsLoading ? '-' : (getStatValue(card) ?? '-')}
                </div>
              </div>
            </div>
          </Col>
        ))}
      </Row>

      {/* ── Search & Action Bar ── */}
      <Card style={{ marginTop: 16 }}>
        <Row gutter={[16, 16]} align="middle">
          <Col xs={24} sm={12} md={8} lg={6}>
            <Input.Search
              placeholder="搜索用户名..."
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
              onSearch={handleSearch}
              allowClear
            />
          </Col>
          <Col xs={12} sm={6} md={4} lg={3}>
            <Select
              placeholder="角色筛选"
              value={roleFilter}
              onChange={(val) => {
                setRoleFilter(val);
                setPage(1);
              }}
              allowClear
              style={{ width: '100%' }}
            >
              {ROLE_OPTIONS.map((opt) => (
                <Option key={String(opt.value)} value={opt.value}>{opt.label}</Option>
              ))}
            </Select>
          </Col>
          <Col>
            <Space>
              <Button type="primary" onClick={() => handleSearch(keyword)}>
                查询
              </Button>
              <Button onClick={handleReset}>重置</Button>
            </Space>
          </Col>
          <Col flex="auto" />
          <Col>
            <Space>
              <Button
                icon={<ReloadOutlined />}
                onClick={fetchUsers}
              >
                刷新数据
              </Button>
              <Button
                icon={<BellOutlined />}
                style={{
                  borderColor: '#52c41a',
                  color: '#52c41a',
                }}
                onClick={openNoticeModal}
              >
                发布通知
              </Button>
              <Button
                type="primary"
                icon={<UserAddOutlined />}
                style={{
                  background: '#13c2c2',
                  borderColor: '#13c2c2',
                }}
                onClick={openCreateModal}
              >
                添加用户
              </Button>
            </Space>
          </Col>
        </Row>
      </Card>

      {/* ── Batch Action Bar ── */}
      {selectedRowKeys.length > 0 && (
        <Card
          style={{
            marginTop: 16,
            background: '#fffbe6',
            border: '1px solid #ffe58f',
          }}
          styles={{
            body: { padding: '12px 16px' },
          }}
        >
          <Row align="middle" gutter={16}>
            <Col>
              <span style={{ fontWeight: 600, color: '#d48806' }}>
                已选 {selectedRowKeys.length} 项
              </span>
            </Col>
            <Col>
              <Space>
                <Button danger icon={<DeleteOutlined />} onClick={handleBatchDelete}>
                  批量删除
                </Button>
                <Button
                  icon={<UserSwitchOutlined />}
                  style={{
                    borderColor: '#eb2f96',
                    color: '#eb2f96',
                  }}
                  onClick={handleBatchRoleChange}
                >
                  批量修改角色
                </Button>
                <Button
                  icon={<DownloadOutlined />}
                  type="primary"
                  ghost
                  onClick={handleExport}
                >
                  导出数据
                </Button>
              </Space>
            </Col>
          </Row>
        </Card>
      )}

      {/* ── Error Alert ── */}
      {error && (
        <Card
          style={{
            marginTop: 16,
            background: '#fff2f0',
            border: '1px solid #ffccc7',
          }}
          styles={{
            body: { padding: '12px 16px' },
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <span style={{ color: '#ff4d4f', fontWeight: 600 }}>加载失败</span>
              <span style={{ color: '#666', marginLeft: 8 }}>{error}</span>
            </div>
            <Button size="small" onClick={fetchUsers}>重试</Button>
          </div>
        </Card>
      )}

      {/* ── User Table ── */}
      <Card
        style={{ marginTop: 16 }}
        styles={{ body: { padding: 0 } }}
      >
        <Table
          columns={columns}
          dataSource={users}
          rowKey={(record) => record.userId || record.id}
          loading={loading}
          rowSelection={rowSelection}
          pagination={{
            current: page,
            pageSize,
            total: totalElements,
            showSizeChanger: true,
            pageSizeOptions: ['10', '20', '50', '100'],
            showTotal: (total, range) =>
              `显示第 ${range[0]}-${range[1]} 条，共 ${total} 条记录`,
          }}
          onChange={handleTableChange}
          scroll={{ x: 800 }}
        />
      </Card>

      {/* ── Add / Edit User Modal ── */}
      <Modal
        title={editingUser ? '编辑用户' : '添加用户'}
        open={userModalVisible}
        onOk={handleUserModalOk}
        onCancel={() => setUserModalVisible(false)}
        confirmLoading={userModalLoading}
        width={520}
        destroyOnClose
      >
        <Form
          form={userForm}
          layout="vertical"
          preserve={false}
          style={{ marginTop: 16 }}
        >
          <Form.Item
            name="username"
            label="用户名"
            rules={[
              { required: true, message: '请输入用户名' },
              { min: 3, message: '用户名至少3个字符' },
              { max: 32, message: '用户名最多32个字符' },
              { pattern: /^[a-zA-Z0-9_]+$/, message: '仅允许字母、数字和下划线' },
            ]}
          >
            <Input placeholder="请输入用户名" disabled={!!editingUser} />
          </Form.Item>

          <Form.Item
            name="role"
            label="角色"
            rules={[{ required: true, message: '请选择角色' }]}
          >
            <Select placeholder="请选择角色">
              <Option value={ROLES.ADMIN}>{ROLE_LABELS.ADMIN}</Option>
              <Option value={ROLES.TEACHER}>{ROLE_LABELS.TEACHER}</Option>
              <Option value={ROLES.STUDENT}>{ROLE_LABELS.STUDENT}</Option>
            </Select>
          </Form.Item>

          <Form.Item
            name="password"
            label={editingUser ? '新密码（留空则不修改）' : '密码'}
            rules={
              editingUser
                ? [{ min: 8, message: '密码至少8个字符' }]
                : [
                    { required: true, message: '请输入密码' },
                    { min: 8, message: '密码至少8个字符' },
                  ]
            }
          >
            <Input.Password
              placeholder={editingUser ? '留空则不修改密码' : '请输入密码'}
            />
          </Form.Item>

          <Form.Item
            name="confirmPassword"
            label="确认密码"
            dependencies={['password']}
            rules={[
              ...(editingUser
                ? []
                : [{ required: true, message: '请确认密码' }]),
              ({ getFieldValue }) => ({
                validator(_, value) {
                  if (!value || getFieldValue('password') === value) {
                    return Promise.resolve();
                  }
                  return Promise.reject(new Error('两次输入的密码不一致'));
                },
              }),
            ]}
          >
            <Input.Password placeholder="请再次输入密码" />
          </Form.Item>
        </Form>
      </Modal>

      {/* ── Publish Notice Modal ── */}
      <Modal
        title="发布通知"
        open={noticeModalVisible}
        onOk={handleNoticeOk}
        onCancel={() => setNoticeModalVisible(false)}
        confirmLoading={noticeLoading}
        width={600}
        destroyOnClose
      >
        <Form
          form={noticeForm}
          layout="vertical"
          preserve={false}
          style={{ marginTop: 16 }}
        >
          <Form.Item
            name="title"
            label="通知标题"
            rules={[{ required: true, message: '请输入通知标题' }]}
          >
            <Input placeholder="请输入通知标题" />
          </Form.Item>

          <Form.Item
            name="content"
            label="通知内容"
            rules={[{ required: true, message: '请输入通知内容' }]}
          >
            <TextArea rows={5} placeholder="请输入通知内容" />
          </Form.Item>

          <Form.Item
            name="targetRole"
            label="通知对象"
            rules={[{ required: true, message: '请选择通知对象' }]}
          >
            <Select placeholder="请选择通知对象">
              {NOTIFY_TARGET_OPTIONS.map((opt) => (
                <Option key={opt.value} value={opt.value}>{opt.label}</Option>
              ))}
            </Select>
          </Form.Item>

          <Form.Item
            name="scheduledAt"
            label="推送时间"
          >
            <DatePicker
              showTime
              style={{ width: '100%' }}
              placeholder="选择推送时间（选填，立即推送则不填）"
            />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
}
