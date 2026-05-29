import React, { useState, useEffect, useCallback } from 'react';
import {
  Form, Input, Select, Button, InputNumber, Space,
  Modal, Result, Progress, Row, Col, message,
} from 'antd';
import {
  FileTextOutlined, EyeOutlined, ReloadOutlined,
  CheckCircleOutlined, CloseOutlined, BulbOutlined,
  SearchOutlined, ThunderboltOutlined, RobotOutlined,
} from '@ant-design/icons';
import EmptyState from '../../components/common/EmptyState';
import courseApi from '../../api/courseApi';
import aiApi from '../../api/aiApi';
import { useTaskPolling } from '../../hooks/useTaskPolling';
import './SyllabusGeneration.css';

const { TextArea } = Input;
const { Option } = Select;

function getCourseLabel(course) {
  const code = course.subject || `C-${course.id}`;
  return `${course.name} (${code})`;
}

function getCourseCreditHours(course) {
  if (!course || course.creditHours == null) return undefined;
  return Number(course.creditHours);
}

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
    progress: taskProgress,
    message: taskMessage,
    isProcessing,
    isCompleted,
    isFailed,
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
      const list = Array.isArray(data) ? data : [];
      setCourses(list);

      if (list.length > 0) {
        const currentId = form.getFieldValue('courseId');
        const course = list.find((c) => c.id === currentId) || list[0];
        form.setFieldsValue({
          courseId: course.id,
          totalHours: getCourseCreditHours(course),
        });
      }
    } catch (err) {
      message.error(err.message || '获取课程列表失败');
    } finally {
      setLoadingCourses(false);
    }
  }

  function handleCourseChange(courseId) {
    const course = courses.find((c) => c.id === courseId);
    form.setFieldsValue({
      courseId,
      totalHours: getCourseCreditHours(course),
    });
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
        setSyllabusContent(res?.data?.content || res?.content || JSON.stringify(res));
        setPreviewVisible(true);
      }
    } catch (err) {
      if (err.errorFields) return;
      message.error(err.message || '提交失败');
    }
  }

  function handleClearForm() {
    form.resetFields();
    setTaskId(null);
    if (courses.length > 0) {
      const first = courses[0];
      form.setFieldsValue({
        courseId: first.id,
        totalHours: getCourseCreditHours(first),
      });
    }
  }

  function handleMySyllabus() {
    if (syllabusContent) {
      setPreviewVisible(true);
    } else {
      message.info('请先生成教学大纲');
    }
  }

  function renderSyllabusContent(html) {
    if (!html) return <EmptyState description="暂无大纲内容" />;
    try {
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
    } catch {
      // fall through
    }
    return (
      <div style={{ whiteSpace: 'pre-wrap', fontFamily: 'inherit', lineHeight: 1.8 }}>
        {html}
      </div>
    );
  }

  return (
    <div className="syllabus-page">
      <div className="syllabus-page-header">
        <h1 className="syllabus-page-title">生成教学大纲</h1>
        <Button
          className="btn-my-syllabus"
          type="primary"
          icon={<FileTextOutlined />}
          onClick={handleMySyllabus}
        >
          我的大纲
        </Button>
      </div>

      <div className="syllabus-main-card">
        <div className="rag-intro">
          <div className="rag-intro-icon">||</div>
          <h2 className="rag-intro-title">基于RAG技术的智能教学大纲生成</h2>
          <div className="rag-intro-flow">
            <SearchOutlined style={{ marginRight: 4 }} />
            自动从知识库中检索相关内容
            {' '}
            →
            {' '}
            <RobotOutlined style={{ marginRight: 4 }} />
            AI基于检索结果生成个性化大纲
          </div>
        </div>

        <div className="rag-info-box">
          <BulbOutlined className="info-icon" />
          <strong>RAG技术说明：</strong>
          系统将根据您选择的课程和教学要求，智能检索该课程知识库中的相关内容，然后基于检索到的知识块生成个性化的教学大纲，确保内容的针对性和准确性。
        </div>

        <Form
          form={form}
          layout="vertical"
          className="syllabus-form"
        >
          <Row gutter={20} align="top">
            <Col xs={24} md={17}>
              <Form.Item
                name="courseId"
                label={<span className="form-label form-label-required">选择课程:</span>}
                rules={[{ required: true, message: '请选择课程' }]}
              >
                <Select
                  placeholder="请选择课程"
                  loading={loadingCourses}
                  showSearch
                  size="large"
                  onChange={handleCourseChange}
                  filterOption={(input, option) =>
                    (option?.children ?? '').toLowerCase().includes(input.toLowerCase())
                  }
                >
                  {courses.map((c) => (
                    <Option key={c.id} value={c.id}>{getCourseLabel(c)}</Option>
                  ))}
                </Select>
              </Form.Item>
              <div className="form-helper" style={{ marginTop: -12, marginBottom: 20 }}>
                系统将自动使用该课程的完整知识库作为RAG检索范围
              </div>
            </Col>
            <Col xs={24} md={7}>
              <Form.Item
                name="totalHours"
                label={<span className="form-label form-label-required">教学学时:</span>}
                rules={[{ required: true, message: '请先在「我的课程」中设置该课程的学时' }]}
              >
                <InputNumber
                  min={1}
                  max={500}
                  style={{ width: '100%' }}
                  size="large"
                  placeholder="—"
                  disabled
                />
              </Form.Item>
              <div className="form-helper" style={{ marginTop: -12 }}>
                与所选课程学时一致 · 1学时 = 45分钟
              </div>
            </Col>
          </Row>

          <Form.Item
            name="requirements"
            label={<span className="form-label">教学要求:</span>}
            rules={[{ required: true, message: '请输入教学要求' }]}
          >
            <TextArea
              rows={5}
              placeholder="我要求多加入典型的、有影响力的国家政策、法律法规、社会热点、企业需求等方面的内容"
              maxLength={2000}
              showCount
            />
          </Form.Item>
          <div className="form-tip">
            <BulbOutlined className="tip-icon" />
            <span>提示：描述越详细，RAG检索的结果越精准，生成的大纲越符合您的要求</span>
          </div>

          <div className="syllabus-form-actions">
            <Button
              className="btn-generate"
              type="primary"
              icon={<ThunderboltOutlined />}
              onClick={handleGenerate}
              loading={isProcessing}
              disabled={isProcessing}
              size="large"
            >
              {isProcessing ? '生成中...' : '基于RAG生成大纲'}
            </Button>
            <Button
              className="btn-clear"
              icon={<CloseOutlined />}
              size="large"
              onClick={handleClearForm}
            >
              清空表单
            </Button>
          </div>
        </Form>
      </div>

      {taskId && (
        <div className="progress-panel">
          {isProcessing && (
            <div style={{ textAlign: 'center', padding: '12px 0' }}>
              <Progress
                type="circle"
                percent={taskProgress}
                status="active"
                size={100}
              />
              <div style={{ marginTop: 16, color: '#8c8c8c' }}>
                {taskMessage || '正在生成大纲...'}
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
        </div>
      )}

      <div className="page-footer">
        © 2025 智素 SmartEdu · 教学实训智能体软件 | 基于 DeepSeek 大模型
      </div>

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
