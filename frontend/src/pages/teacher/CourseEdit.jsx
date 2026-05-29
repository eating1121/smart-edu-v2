import React, { useState, useEffect } from 'react';
import { Card, Form, Input, Button, message, Space } from 'antd';
import { ArrowLeftOutlined, SaveOutlined } from '@ant-design/icons';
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
        form.setFieldsValue({
          name: data.name,
          subject: data.subject,
          description: data.description,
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
      if (courseId) {
        await courseApi.updateCourse(courseId, values);
        message.success('课程更新成功');
      } else {
        await courseApi.createCourse(values);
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
        extra={
          <Space>
            <Button icon={<ArrowLeftOutlined />} onClick={() => navigate('/teacher/courses')}>
              返回列表
            </Button>
          </Space>
        }
      />

      <Card>
        <Form
          form={form}
          layout="vertical"
          onFinish={handleSave}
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
            label="学科"
            rules={[{ required: true, message: '请输入学科' }]}
          >
            <Input placeholder="例如：数学、计算机" maxLength={50} />
          </Form.Item>

          <Form.Item name="description" label="课程描述">
            <TextArea
              placeholder="简要描述课程内容..."
              rows={4}
              maxLength={500}
              showCount
            />
          </Form.Item>

          <Form.Item>
            <Space>
              <Button onClick={() => navigate('/teacher/courses')}>
                取消
              </Button>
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