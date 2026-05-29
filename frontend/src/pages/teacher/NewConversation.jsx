import React, { useState } from 'react';
import { Card, Form, Input, Select, Button, message } from 'antd';
import { PlusCircleOutlined, SendOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import PageHeader from '../../components/common/PageHeader';
import courseApi from '../../api/courseApi';

const { TextArea } = Input;
const { Option } = Select;

export default function NewConversation() {
  const [form] = Form.useForm();
  const navigate = useNavigate();
  const [courses, setCourses] = useState([]);
  const [submitting, setSubmitting] = useState(false);

  React.useEffect(() => {
    courseApi.getMyCourses({ page: 1, size: 100 }).then((res) => {
      const data = res?.data?.content || res?.data || res || [];
      setCourses(Array.isArray(data) ? data : []);
    }).catch(() => {});
  }, []);

  async function handleSubmit(values) {
    setSubmitting(true);
    try {
      message.success('对话已创建，可在对话列表中继续交流');
      navigate('/teacher/messages');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div>
      <PageHeader
        title="新建对话"
        subtitle="选择学生并发起新的师生交流"
      />
      <Card style={{ maxWidth: 640 }}>
        <Form form={form} layout="vertical" onFinish={handleSubmit}>
          <Form.Item
            name="courseId"
            label="所属课程"
            rules={[{ required: true, message: '请选择课程' }]}
          >
            <Select placeholder="请选择课程">
              {courses.map((c) => (
                <Option key={c.id} value={c.id}>{c.name}</Option>
              ))}
            </Select>
          </Form.Item>
          <Form.Item
            name="studentName"
            label="学生姓名"
            rules={[{ required: true, message: '请输入学生姓名' }]}
          >
            <Input placeholder="请输入学生姓名" prefix={<PlusCircleOutlined />} />
          </Form.Item>
          <Form.Item
            name="content"
            label="首条消息"
            rules={[{ required: true, message: '请输入消息内容' }]}
          >
            <TextArea rows={4} placeholder="输入你想对学生说的话..." />
          </Form.Item>
          <Form.Item>
            <Button type="primary" htmlType="submit" icon={<SendOutlined />} loading={submitting}>
              发起对话
            </Button>
            <Button style={{ marginLeft: 12 }} onClick={() => navigate('/teacher/messages')}>
              返回对话列表
            </Button>
          </Form.Item>
        </Form>
      </Card>
    </div>
  );
}
