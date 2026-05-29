import React, { useState, useEffect, useCallback } from 'react';
import {
  Modal, Button, Space, Spin, Empty, message, Form, Input, Select, InputNumber,
} from 'antd';
import {
  TeamOutlined, CloseOutlined, PlusOutlined, DownloadOutlined,
  AppstoreOutlined, LineChartOutlined,   UsergroupAddOutlined,
  SaveOutlined,
} from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import userApi from '../../api/userApi';
import {
  loadCourseGroups, saveCourseGroups, TEACHING_STRATEGIES,
} from '../../utils/courseGroups';
import './CourseModals.css';

const { TextArea } = Input;
const { Option } = Select;

function formatDate(dateStr) {
  if (!dateStr) return '—';
  const d = new Date(dateStr);
  return `${d.getFullYear()}/${d.getMonth() + 1}/${d.getDate()}`;
}

function CreateGroupModal({ open, courseId, onClose, onCreated }) {
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    const values = await form.validateFields();
    setLoading(true);
    try {
      const groups = loadCourseGroups(courseId);
      const newGroup = {
        id: `group-${Date.now()}`,
        name: values.name,
        description: values.description || '',
        strategy: values.strategy,
        maxMembers: values.maxMembers || 6,
        memberIds: [],
        createdAt: new Date().toISOString(),
      };
      saveCourseGroups(courseId, [...groups, newGroup]);
      message.success('分组创建成功');
      form.resetFields();
      onCreated?.();
      onClose();
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal
      title={(
        <div className="modal-title-wrap">
          <TeamOutlined />
          创建学生分组
        </div>
      )}
      open={open}
      onCancel={onClose}
      width={520}
      className="create-group-modal"
      destroyOnClose
      footer={(
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 12 }}>
          <Button icon={<CloseOutlined />} onClick={onClose}>取消</Button>
          <Button type="primary" icon={<SaveOutlined />} loading={loading} onClick={handleSubmit}>
            创建分组
          </Button>
        </div>
      )}
    >
      <Form form={form} layout="vertical" initialValues={{ strategy: 'innovation', maxMembers: 6 }}>
        <Form.Item
          label={<>分组名称 <span style={{ color: '#ff4d4f' }}>*</span></>}
          name="name"
          rules={[{ required: true, message: '请输入分组名称' }]}
        >
          <Input placeholder="例如：第三组" />
        </Form.Item>
        <Form.Item label="分组描述" name="description">
          <TextArea rows={3} placeholder="可选：描述分组特点或教学方法" />
        </Form.Item>
        <Form.Item label="教学策略" name="strategy">
          <Select>
            {TEACHING_STRATEGIES.map((s) => (
              <Option key={s.value} value={s.value}>{s.label}</Option>
            ))}
          </Select>
        </Form.Item>
        <Form.Item label="最大人数" name="maxMembers">
          <InputNumber min={2} max={50} style={{ width: '100%' }} />
        </Form.Item>
      </Form>
    </Modal>
  );
}

function ViewGroupsModal({ open, courseId, onClose }) {
  const [groups, setGroups] = useState([]);

  useEffect(() => {
    if (open && courseId) {
      setGroups(loadCourseGroups(courseId));
    }
  }, [open, courseId]);

  return (
    <Modal
      title="查看分组"
      open={open}
      onCancel={onClose}
      className="view-groups-modal"
      footer={<Button onClick={onClose}>关闭</Button>}
      width={520}
    >
      {groups.length === 0 ? (
        <Empty description="暂无分组，请先创建分组" />
      ) : (
        groups.map((g) => {
          const strategy = TEACHING_STRATEGIES.find((s) => s.value === g.strategy);
          return (
            <div key={g.id} className="group-item">
              <div style={{ fontWeight: 600, marginBottom: 4 }}>{g.name}</div>
              {g.description && <div style={{ color: '#8c8c8c', fontSize: 13, marginBottom: 4 }}>{g.description}</div>}
              <div style={{ fontSize: 13, color: '#595959' }}>
                策略：{strategy?.label || g.strategy} · 最大 {g.maxMembers} 人 · 已加入 {g.memberIds?.length || 0} 人
              </div>
            </div>
          );
        })
      )}
    </Modal>
  );
}

export default function StudentManagementModal({ open, course, onClose }) {
  const navigate = useNavigate();
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(false);
  const [createGroupOpen, setCreateGroupOpen] = useState(false);
  const [viewGroupsOpen, setViewGroupsOpen] = useState(false);

  const fetchStudents = useCallback(async () => {
    if (!course?.id) return;
    setLoading(true);
    try {
      const res = await userApi.getMyStudents({ courseId: course.id });
      const data = res?.data || res || [];
      setStudents(Array.isArray(data) ? data : []);
    } catch (err) {
      message.error(err.message || '获取学生列表失败');
      setStudents([]);
    } finally {
      setLoading(false);
    }
  }, [course?.id]);

  useEffect(() => {
    if (open && course?.id) fetchStudents();
  }, [open, course?.id, fetchStudents]);

  const handleExport = () => {
    if (students.length === 0) {
      message.warning('暂无学生可导出');
      return;
    }
    const header = '姓名,学号,邮箱,加入时间\n';
    const rows = students.map((s) => (
      `${s.name || ''},${s.studentNo || s.username || ''},${s.email || ''},${formatDate(s.joinedAt)}`
    )).join('\n');
    const blob = new Blob([`\uFEFF${header}${rows}`], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${course?.name || '课程'}-学生名单.csv`;
    a.click();
    URL.revokeObjectURL(url);
    message.success('名单已导出');
  };

  if (!course) return null;

  const maxCapacityText = course.maxCapacity ? `${course.maxCapacity}人` : '无限制';

  return (
    <>
      <Modal
        title={(
          <div className="modal-title-wrap">
            <TeamOutlined />
            学生管理 - {course.name}
          </div>
        )}
        open={open}
        onCancel={onClose}
        width={720}
        className="student-mgmt-modal"
        footer={(
          <div style={{ textAlign: 'right' }}>
            <Button icon={<CloseOutlined />} onClick={onClose}>关闭</Button>
          </div>
        )}
      >
        <div className="course-summary">
          <span>学生总数：<strong>{students.length}人</strong></span>
          <span>上课时间：<strong>{course.scheduleTime || '未设置'}</strong></span>
          <span>上课地点：<strong>{course.location || '未设置'}</strong></span>
          <span>最大容量：<strong>{maxCapacityText}</strong></span>
        </div>

        <div className="action-btns">
          <Button className="btn-create-group" icon={<PlusOutlined />} onClick={() => setCreateGroupOpen(true)}>
            创建分组
          </Button>
          <Button className="btn-view-groups" icon={<AppstoreOutlined />} onClick={() => setViewGroupsOpen(true)}>
            查看分组
          </Button>
          <Button className="btn-export" icon={<DownloadOutlined />} onClick={handleExport}>
            导出名单
          </Button>
        </div>

        <Spin spinning={loading}>
          {students.length === 0 && !loading ? (
            <Empty description="暂无学生加入该课程" />
          ) : (
            students.map((student) => (
              <div key={student.id} className="student-card">
                <div className="student-card-header">
                  <div>
                    <div className="student-name">{student.name || student.username}</div>
                    <div className="student-no">{student.studentNo || student.username}</div>
                  </div>
                  <Space className="student-actions">
                    <Button
                      size="small"
                      style={{ background: '#f9f0ff', borderColor: '#d3adf7', color: '#722ed1' }}
                      icon={<LineChartOutlined />}
                      onClick={() => navigate('/teacher/analytics', { state: { courseId: course.id } })}
                    />
                    <Button
                      size="small"
                      style={{ background: '#e6fffb', borderColor: '#87e8de', color: '#13c2c2' }}
                      icon={<UsergroupAddOutlined />}
                      onClick={() => setViewGroupsOpen(true)}
                    />
                  </Space>
                </div>
                <div className="student-meta">
                  <div>班级：{student.className || '未设置'}</div>
                  <div>专业：{student.major || '未设置'}</div>
                  <div>年级：{student.grade || '未设置'}</div>
                  <div>加入时间：{formatDate(student.joinedAt)}</div>
                </div>
              </div>
            ))
          )}
        </Spin>
      </Modal>

      <CreateGroupModal
        open={createGroupOpen}
        courseId={course.id}
        onClose={() => setCreateGroupOpen(false)}
        onCreated={() => setViewGroupsOpen(true)}
      />

      <ViewGroupsModal
        open={viewGroupsOpen}
        courseId={course.id}
        onClose={() => setViewGroupsOpen(false)}
      />
    </>
  );
}
