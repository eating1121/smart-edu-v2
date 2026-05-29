import React, { useState, useEffect, useCallback } from 'react';
import {
  Card, Form, Input, Select, Button, InputNumber, Alert, Space,
  Typography, Modal, Steps, Result, Spin, Progress, Divider, Row, Col,
} from 'antd';
import {
  RobotOutlined, FileTextOutlined, EyeOutlined,
  ReloadOutlined, CheckCircleOutlined,
} from '@ant-design/icons';
import PageHeader from '../../components/common/PageHeader';
import EmptyState from '../../components/common/EmptyState';
import courseApi from '../../api/courseApi';
import aiApi from '../../api/aiApi';
import { useTaskPolling } from '../../hooks/useTaskPolling';

const { TextArea } = Input;
const { Text, Title } = Typography;
const { Option } = Select;

export default function TeacherSyllabusGeneration() {
  const [form] = Form.useForm();
  const [courses, setCourses] = useState([]);
  const [loadingCourses, setLoadingCourses] = useState(false);
  const [taskId, setTaskId] = useState(null);
  const [previewVisible, setPreviewVisible] = useState(false);
  const [syllabusContent, setSyllabusContent] = useState('');
  const [generatedId, setGeneratedId] = useState(null);

  const handleTaskComplete = useCallback((result) => {
    if (result?.syllabusId) {
      setGeneratedId(result.syllabusId);
      // Fetch syllabus content
      aiApi.getSyllabus(result.syllabusId).then((res) => {
        const content = res?.data?.content || res?.content || '';
        setSyllabusContent(content);
      }).catch(() => {
        setSyllabusContent(result?.content || JSON.stringify(result));
      });
    } else {
      setSyllabusContent(result?.content || JSON.stringify(result));
    }
  }, []);

  const {
    status: taskStatus,
    progress: taskProgress,
    message: taskMessage,
    isProcessing,
    isCompleted,
    isFailed,
    startPolling,
  } = useTaskPolling(taskId, {
    interval: 2000,
    onComplete: handleTaskComplete,
    onError: (err) => {
      message.error(err.message || '大纲生成失败');
    },
  });

  useEffect(() => {
    fetchCourses();
  }, []);

  useEffect(() => {
    if (isCompleted) {
      setPreviewVisible(true);
    }
  }, [isCompleted]);

  async function fetchCourses() {
    setLoadingCourses(true);
    try {
      const res = await courseApi.getMyCourses({ page: 1, size: 100 });
      const data = res?.data?.content || res?.data || res || [];
      setCourses(Array.isArray(data) ? data : []);
    } catch (err) {
      message.error(err.message || '获取课程列表失败');
    } finally {
      setLoadingCourses(false);
    }
  }

  async function handleGenerate() {
    try {
      const values = await form.validateFields();
      setTaskId(null);
      setSyllabusContent('');
      setGeneratedId(null);

      const res = await aiApi.generateSyllabus({
        courseId: values.courseId,
        requirements: values.requirements,
        totalHours: values.totalHours,
      });

      const resultTaskId = res?.data?.taskId || res?.taskId;
      if (resultTaskId) {
        setTaskId(resultTaskId);
        message.info('大纲生成任务已提交，正在处理...');
      } else {
        // Maybe it's returned directly
        setSyllabusContent(res?.data?.content || res?.content || JSON.stringify(res));
        setPreviewVisible(true);
      }
    } catch (err) {
      if (err.errorFields) return;
      message.error(err.message || '提交失败');
    }
  }

  function renderSyllabusContent(html) {
    if (!html) return <EmptyState description="暂无大纲内容" />;
    try {
      // Try to parse as JSON first
      const parsed = typeof html === 'string' ? (() => {
        try { return JSON.parse(html); } catch { return null; }
      })() : html;

      if (parsed && typeof parsed === 'object') {
        return (
          <div style={{ whiteSpace: 'pre-wrap' }}>
            {JSON.stringify(parsed, null, 2)}
          </div>
        );
      }
    } catch {}
    return (
      <div style={{ whiteSpace: 'pre-wrap', fontFamily: 'inherit', lineHeight: 1.8 }}>
        {html}
      </div>
    );
  }

  return (
    <div>
      <PageHeader
        title="智能大纲生成"
        subtitle="AI 辅助生成课程教学大纲"
      />

      <Row gutter={24}>
        <Col xs={24} lg={12}>
          <Card title={<Space><RobotOutlined />生成配置</Space>}>
            <Form
              form={form}
              layout="vertical"
              initialValues={{ totalHours: 32 }}
            >
              <Form.Item
                name="courseId"
                label="选择课程"
                rules={[{ required: true, message: '请选择课程' }]}
              >
                <Select
                  placeholder="请选择课程"
                  loading={loadingCourses}
                  showSearch
                  filterOption={(input, option) =>
                    option.children.toLowerCase().includes(input.toLowerCase())
                  }
                >
                  {courses.map((c) => (
                    <Option key={c.id} value={c.id}>{c.name}</Option>
                  ))}
                </Select>
              </Form.Item>

              <Form.Item
                name="requirements"
                label="教学要求"
                rules={[{ required: true, message: '请输入教学要求' }]}
                extra="描述课程目标、重点难点、参考教材等要求"
              >
                <TextArea
                  rows={6}
                  placeholder="请描述课程的教学要求，例如：&#10;1. 课程目标与定位&#10;2. 重点难点内容&#10;3. 参考教材&#10;4. 特殊要求"
                  maxLength={2000}
                  showCount
                />
              </Form.Item>

              <Form.Item
                name="totalHours"
                label="总课时"
                rules={[{ required: true, message: '请输入总课时' }]}
              >
                <InputNumber
                  min={4}
                  max={200}
                  style={{ width: '100%' }}
                  placeholder="请输入总课时数"
                />
              </Form.Item>

              <Form.Item>
                <Button
                  type="primary"
                  icon={<RobotOutlined />}
                  onClick={handleGenerate}
                  loading={isProcessing}
                  disabled={isProcessing}
                  size="large"
                  block
                >
                  {isProcessing ? '生成中...' : '开始生成大纲'}
                </Button>
              </Form.Item>
            </Form>
          </Card>
        </Col>

        <Col xs={24} lg={12}>
          {/* Progress */}
          {taskId && (
            <Card title={<Space><FileTextOutlined />生成进度</Space>} style={{ marginBottom: 16 }}>
              {isProcessing && (
                <div style={{ textAlign: 'center', padding: '20px 0' }}>
                  <Progress
                    type="circle"
                    percent={taskProgress}
                    status="active"
                    size={120}
                  />
                  <div style={{ marginTop: 16 }}>
                    <Text type="secondary">{taskMessage || '正在生成大纲...'}</Text>
                  </div>
                </div>
              )}

              {isCompleted && (
                <Result
                  status="success"
                  title="大纲生成完成"
                  subTitle="已成功生成教学大纲"
                  icon={<CheckCircleOutlined />}
                  extra={
                    <Button
                      type="primary"
                      icon={<EyeOutlined />}
                      onClick={() => setPreviewVisible(true)}
                    >
                      预览大纲
                    </Button>
                  }
                />
              )}

              {isFailed && (
                <Result
                  status="error"
                  title="生成失败"
                  subTitle={taskMessage || '请稍后重试'}
                  extra={
                    <Button
                      icon={<ReloadOutlined />}
                      onClick={handleGenerate}
                    >
                      重新生成
                    </Button>
                  }
                />
              )}
            </Card>
          )}

          {/* Tips */}
          <Card title="使用提示">
            <div style={{ padding: '8px 0' }}>
              <Steps
                direction="vertical"
                size="small"
                current={-1}
                items={[
                  { title: '选择课程', description: '选择需要生成大纲的课程' },
                  { title: '填写要求', description: '详细描述教学目标、重点和参考教材' },
                  { title: '设置课时', description: '输入课程总课时数' },
                  { title: '生成大纲', description: 'AI 将根据输入自动生成完整的教学大纲' },
                  { title: '预览与导出', description: '生成完成后可预览并导出大纲内容' },
                ]}
              />
            </div>
          </Card>
        </Col>
      </Row>

      {/* Preview Modal */}
      <Modal
        title="大纲预览"
        open={previewVisible}
        onCancel={() => setPreviewVisible(false)}
        footer={
          <Space>
            <Button onClick={() => setPreviewVisible(false)}>关闭</Button>
            {generatedId && (
              <Button
                type="primary"
                icon={<FileTextOutlined />}
                onClick={() => {
                  message.success('大纲内容已就绪，请复制使用');
                }}
              >
                导出
              </Button>
            )}
          </Space>
        }
        width={800}
      >
        <div style={{ minHeight: 300, maxHeight: '60vh', overflow: 'auto' }}>
          {renderSyllabusContent(syllabusContent)}
        </div>
      </Modal>
    </div>
  );
}
