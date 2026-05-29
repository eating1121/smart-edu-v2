import React, { useState, useEffect } from 'react';
import { Card, Form, Input, Button, message, Space, Row, Col, InputNumber } from 'antd';
import { ArrowLeftOutlined, SaveOutlined, PlusOutlined, DeleteOutlined } from '@ant-design/icons';
import { useParams, useNavigate } from 'react-router-dom';
import PageHeader from '../../components/common/PageHeader';
import Loading from '../../components/common/Loading';
import courseApi from '../../api/courseApi';

const { TextArea } = Input;

export default function CourseEdit() {
  const { courseId } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [saveLoading, setSaveLoading] = useState(false);
  const [form] = Form.useForm();
  const [objectives, setObjectives] = useState(['']);

  useEffect(() => {
    if (courseId) {
      fetchCourse();
    } else {
      setLoading(false);
    }
  }, [courseId]);

  const fetchCourse = async () => {
    try {
      const res = await courseApi.getCourse(courseId);
      const data = res?.data;
      if (data) {
        let parsedObjectives = [''];
        if (data.objectives) {
          try {
            parsedObjectives = JSON.parse(data.objectives);
            if (!Array.isArray(parsedObjectives) || parsedObjectives.length === 0) {
              parsedObjectives = [''];
            }
          } catch {
            parsedObjectives = [''];
          }
        }
        setObjectives(parsedObjectives);
        form.setFieldsValue({
          name: data.name,
          semester: data.semester,
          scheduleTime: data.scheduleTime,
          location: data.location,
          description: data.description,
          credits: data.credits,
          creditHours: data.creditHours,
        });
      }
    } catch (err) {
      message.error(err.message || '获取课程信息失败');
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async (values) => {
    setSaveLoading(true);
    try {
      const payload = {
        ...values,
        objectives: objectives.map((o) => o.trim()).filter(Boolean),
      };
      if (courseId) {
        await courseApi.updateCourse(courseId, payload);
        message.success('课程更新成功');
      } else {
        await courseApi.createCourse(payload);
        message.success('课程创建成功');
      }
      navigate('/teacher/courses');
    } catch (err) {
      message.error(err.message || '保存失败');
    } finally {
      setSaveLoading(false);
    }
  };

  if (loading) {
    return <Loading />;
  }

  return (
    <div>
      <PageHeader
        title={courseId ? '编辑课程' : '创建课程'}
        subtitle={courseId ? '修改课程信息' : '添加新课程'}
        extra={(
          <Button icon={<ArrowLeftOutlined />} onClick={() => navigate('/teacher/courses')}>
            返回列表
          </Button>
        )}
      />

      <Card>
        <Form form={form} layout="vertical" onFinish={handleSave} autoComplete="off">
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item name="name" label="课程名称" rules={[{ required: true, message: '请输入课程名称' }]}>
                <Input placeholder="例如：操作系统" maxLength={100} />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="semester" label="开课学期" rules={[{ required: true, message: '请输入开课学期' }]}>
                <Input placeholder="例如：2025春" />
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={16}>
            <Col span={12}>
              <Form.Item name="scheduleTime" label="时间">
                <Input placeholder="例如：周一 8:00-10:00" maxLength={100} />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="location" label="地点">
                <Input placeholder="例如：教学楼 A101" maxLength={100} />
              </Form.Item>
            </Col>
          </Row>

          <Form.Item name="description" label="课程描述">
            <TextArea placeholder="简要描述课程内容..." rows={4} maxLength={500} showCount />
          </Form.Item>

          <Form.Item label="培养目标">
            {objectives.map((obj, index) => (
              <Space key={index} style={{ display: 'flex', marginBottom: 8 }} align="baseline">
                <span>{index + 1}.</span>
                <Input
                  style={{ flex: 1 }}
                  value={obj}
                  onChange={(e) => setObjectives((prev) => prev.map((item, i) => (i === index ? e.target.value : item)))}
                  placeholder="请输入培养目标描述"
                />
                {objectives.length > 1 && (
                  <Button type="text" danger icon={<DeleteOutlined />} onClick={() => setObjectives((prev) => prev.filter((_, i) => i !== index))} />
                )}
              </Space>
            ))}
            <Button type="dashed" block icon={<PlusOutlined />} onClick={() => setObjectives((prev) => [...prev, ''])}>
              添加培养目标
            </Button>
          </Form.Item>

          <Row gutter={16}>
            <Col span={12}>
              <Form.Item name="credits" label="学分" rules={[{ required: true, message: '请输入学分' }]}>
                <InputNumber min={1} max={20} style={{ width: '100%' }} />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="creditHours" label="学时" rules={[{ required: true, message: '请输入学时' }]}>
                <InputNumber min={16} max={200} style={{ width: '100%' }} />
              </Form.Item>
            </Col>
          </Row>

          <Form.Item>
            <Space>
              <Button onClick={() => navigate('/teacher/courses')}>取消</Button>
              <Button type="primary" htmlType="submit" loading={saveLoading} icon={<SaveOutlined />}>
                {courseId ? '保存修改' : '创建课程'}
              </Button>
            </Space>
          </Form.Item>
        </Form>
      </Card>
    </div>
  );
}
