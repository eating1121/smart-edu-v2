import React, { useState } from 'react';
import { Modal, Form, Input, Button, Row, Col, InputNumber, message } from 'antd';
import {
  PlusOutlined, CloseOutlined, SaveOutlined,
  BookOutlined, CalendarOutlined, UnorderedListOutlined,
  StarOutlined, ClockCircleOutlined, DeleteOutlined,
  EnvironmentOutlined,
} from '@ant-design/icons';
import courseApi from '../../api/courseApi';
import './CourseModals.css';

const { TextArea } = Input;

export default function CreateCourseModal({ open, onClose, onSuccess }) {
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const [objectives, setObjectives] = useState(['']);

  const resetForm = () => {
    form.resetFields();
    setObjectives(['']);
  };

  const handleClose = () => {
    resetForm();
    onClose();
  };

  const addObjective = () => setObjectives((prev) => [...prev, '']);

  const removeObjective = (index) => {
    setObjectives((prev) => prev.filter((_, i) => i !== index));
  };

  const updateObjective = (index, value) => {
    setObjectives((prev) => prev.map((item, i) => (i === index ? value : item)));
  };

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      setLoading(true);
      const filteredObjectives = objectives.map((o) => o.trim()).filter(Boolean);
      await courseApi.createCourse({
        name: values.name,
        semester: values.semester,
        scheduleTime: values.scheduleTime || '',
        location: values.location || '',
        description: values.description || '',
        credits: values.credits,
        creditHours: values.creditHours,
        objectives: filteredObjectives,
      });
      message.success('课程创建成功');
      resetForm();
      onSuccess?.();
      onClose();
    } catch (err) {
      if (err.errorFields) return;
      message.error(err.message || '创建课程失败');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal
      title={(
        <div className="modal-title-wrap">
          <PlusOutlined />
          新建课程
        </div>
      )}
      open={open}
      onCancel={handleClose}
      width={640}
      className="create-course-modal"
      destroyOnClose
      footer={(
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 12 }}>
          <Button icon={<CloseOutlined />} onClick={handleClose}>取消</Button>
          <Button type="primary" icon={<SaveOutlined />} loading={loading} onClick={handleSubmit}>
            创建课程
          </Button>
        </div>
      )}
    >
      <Form form={form} layout="vertical" initialValues={{ credits: 3, creditHours: 48 }}>
        <Row gutter={16}>
          <Col span={12}>
            <Form.Item
              label={<span className="field-label"><BookOutlined style={{ color: '#1677ff' }} /> 课程名称 <span style={{ color: '#ff4d4f' }}>*</span></span>}
              name="name"
              rules={[{ required: true, message: '请输入课程名称' }]}
            >
              <Input placeholder="例如：操作系统" />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item
              label={<span className="field-label"><CalendarOutlined style={{ color: '#1677ff' }} /> 开课学期 <span style={{ color: '#ff4d4f' }}>*</span></span>}
              name="semester"
              rules={[{ required: true, message: '请输入开课学期' }]}
            >
              <Input placeholder="例如：2025春" />
            </Form.Item>
          </Col>
        </Row>

        <Row gutter={16}>
          <Col span={12}>
            <Form.Item
              label={<span className="field-label"><ClockCircleOutlined style={{ color: '#1677ff' }} /> 时间</span>}
              name="scheduleTime"
            >
              <Input placeholder="例如：周一 8:00-10:00" />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item
              label={<span className="field-label"><EnvironmentOutlined style={{ color: '#1677ff' }} /> 地点</span>}
              name="location"
            >
              <Input placeholder="例如：教学楼 A101" />
            </Form.Item>
          </Col>
        </Row>

        <Form.Item
          label={<span className="field-label"><UnorderedListOutlined style={{ color: '#1677ff' }} /> 课程描述</span>}
          name="description"
        >
          <TextArea rows={3} placeholder="请简要描述课程内容与目标" />
        </Form.Item>

        <Form.Item label="培养目标">
          <div className="objectives-box">
            {objectives.map((obj, index) => (
              <div key={index} className="objective-item">
                <span className="objective-index">{index + 1}</span>
                <Input
                  value={obj}
                  onChange={(e) => updateObjective(index, e.target.value)}
                  placeholder="请输入培养目标描述"
                />
                {objectives.length > 1 && (
                  <Button
                    type="text"
                    danger
                    icon={<DeleteOutlined />}
                    onClick={() => removeObjective(index)}
                  />
                )}
              </div>
            ))}
            <Button type="dashed" block icon={<PlusOutlined />} onClick={addObjective}>
              添加培养目标
            </Button>
          </div>
        </Form.Item>

        <Row gutter={16}>
          <Col span={12}>
            <Form.Item
              label={<span className="field-label"><StarOutlined style={{ color: '#1677ff' }} /> 学分 <span style={{ color: '#ff4d4f' }}>*</span></span>}
              name="credits"
              rules={[{ required: true, message: '请输入学分' }]}
            >
              <InputNumber min={1} max={20} style={{ width: '100%' }} />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item
              label={<span className="field-label"><ClockCircleOutlined style={{ color: '#1677ff' }} /> 学时 <span style={{ color: '#ff4d4f' }}>*</span></span>}
              name="creditHours"
              rules={[{ required: true, message: '请输入学时' }]}
            >
              <InputNumber min={16} max={200} style={{ width: '100%' }} />
            </Form.Item>
          </Col>
        </Row>
      </Form>
    </Modal>
  );
}
