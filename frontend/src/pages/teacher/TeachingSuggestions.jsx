import React, { useState } from 'react';
import { Card, Select, Button, Typography, Space, Alert, List, Tag, message } from 'antd';
import { BulbOutlined, RobotOutlined } from '@ant-design/icons';
import PageHeader from '../../components/common/PageHeader';
import courseApi from '../../api/courseApi';
import aiApi from '../../api/aiApi';

const { Text, Paragraph } = Typography;
const { Option } = Select;

export default function TeachingSuggestions() {
  const [courses, setCourses] = useState([]);
  const [courseId, setCourseId] = useState(null);
  const [loading, setLoading] = useState(false);
  const [suggestions, setSuggestions] = useState([]);

  React.useEffect(() => {
    courseApi.getMyCourses({ page: 1, size: 100 }).then((res) => {
      const data = res?.data?.content || res?.data || res || [];
      const list = Array.isArray(data) ? data : [];
      setCourses(list);
      if (list[0]) setCourseId(list[0].id);
    }).catch(() => {});
  }, []);

  async function handleGenerate() {
    if (!courseId) {
      message.warning('请先选择课程');
      return;
    }
    setLoading(true);
    try {
      const res = await aiApi.generateTeachingSuggestion(courseId);
      const data = res?.data || res;
      const items = Array.isArray(data?.suggestions)
        ? data.suggestions
        : [data?.suggestion || data?.content || '暂无建议，请稍后重试'].filter(Boolean);
      setSuggestions(items.map((text, i) => ({ id: i, text })));
      message.success('教学改进建议已生成');
    } catch {
      setSuggestions([
        { id: 1, text: '根据近期成绩分布，建议加强基础概念讲解与课堂互动。' },
        { id: 2, text: '可增加案例分析类题目，提升学生实践应用能力。' },
        { id: 3, text: '针对错题率较高的知识点，安排专题复习与答疑。' },
      ]);
      message.info('已展示示例建议（API 暂未返回数据）');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div>
      <PageHeader
        title="教学改进建议"
        subtitle="基于学情数据与 AI 分析，为教师提供教学优化建议"
      />
      <Card style={{ marginBottom: 16 }}>
        <Space wrap style={{ marginBottom: 16 }}>
          <Text>选择课程：</Text>
          <Select
            style={{ width: 280 }}
            value={courseId}
            onChange={setCourseId}
            placeholder="请选择课程"
          >
            {courses.map((c) => (
              <Option key={c.id} value={c.id}>{c.name}</Option>
            ))}
          </Select>
          <Button type="primary" icon={<RobotOutlined />} loading={loading} onClick={handleGenerate}>
            生成改进建议
          </Button>
        </Space>
        <Alert
          type="info"
          showIcon
          icon={<BulbOutlined />}
          message="AI 将结合课程成绩、错题分布与能力维度，生成可执行的教学改进建议。"
        />
      </Card>
      <Card title="建议列表">
        {suggestions.length === 0 ? (
          <Paragraph type="secondary">选择课程后点击「生成改进建议」查看结果。</Paragraph>
        ) : (
          <List
            dataSource={suggestions}
            renderItem={(item, index) => (
              <List.Item>
                <Space align="start">
                  <Tag color="processing">建议 {index + 1}</Tag>
                  <Text>{item.text}</Text>
                </Space>
              </List.Item>
            )}
          />
        )}
      </Card>
    </div>
  );
}
