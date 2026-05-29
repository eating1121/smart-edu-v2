import React, { useState, useEffect, useCallback } from 'react';
import {
  Card, Form, Input, Select, Button, InputNumber, Space, Typography,
  Divider, Alert, Row, Col, Collapse, Table, Tag, Progress, Result,
  Modal, Steps, message, Tooltip, Spin,
} from 'antd';
import {
  RobotOutlined, FileTextOutlined, PlusOutlined, DeleteOutlined,
  CheckCircleOutlined, ReloadOutlined, WarningOutlined, EyeOutlined,
} from '@ant-design/icons';
import PageHeader from '../../components/common/PageHeader';
import courseApi from '../../api/courseApi';
import aiApi from '../../api/aiApi';
import examApi from '../../api/examApi';
import { useTaskPolling } from '../../hooks/useTaskPolling';

const { Text, Title } = Typography;
const { TextArea } = Input;
const { Option } = Select;
const { Panel } = Collapse;

const QUESTION_TYPE_OPTIONS = [
  { value: 'CHOICE', label: '选择题' },
  { value: 'JUDGE', label: '判断题' },
  { value: 'FILL_BLANK', label: '填空题' },
  { value: 'ESSAY', label: '解答题' },
];

const DIFFICULTY_OPTIONS = [
  { value: 'EASY', label: '简单', color: 'green' },
  { value: 'MEDIUM', label: '中等', color: 'orange' },
  { value: 'HARD', label: '困难', color: 'red' },
];

export default function TeacherExamGeneration() {
  const [form] = Form.useForm();
  const [courses, setCourses] = useState([]);
  const [loadingCourses, setLoadingCourses] = useState(false);
  const [taskId, setTaskId] = useState(null);
  const [generatedExamId, setGeneratedExamId] = useState(null);
  const [previewVisible, setPreviewVisible] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const [previewContent, setPreviewContent] = useState('');
  const [validationErrors, setValidationErrors] = useState([]);

  const handleTaskComplete = useCallback((result) => {
    if (result?.examId) {
      setGeneratedExamId(result.examId);
      // Preview
      aiApi.previewExam(result.examId).then((res) => {
        setPreviewContent(res?.data || res);
      }).catch(() => {
        setPreviewContent(JSON.stringify(result, null, 2));
      });
    } else {
      setPreviewContent(JSON.stringify(result, null, 2));
    }
  }, []);

  const {
    status: taskStatus,
    progress: taskProgress,
    message: taskMessage,
    isProcessing,
    isCompleted,
    isFailed,
  } = useTaskPolling(taskId, {
    interval: 2000,
    onComplete: handleTaskComplete,
    onError: (err) => {
      message.error(err.message || '试卷生成失败');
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

  function validateForm(values) {
    const errors = [];

    // Validate question types total score
    const questionTypes = values.questionTypes || [];
    if (questionTypes.length === 0) {
      errors.push('请至少添加一种题型');
    }

    const questionTypeScoreSum = questionTypes.reduce(
      (sum, qt) => sum + (qt.count || 0) * (qt.score || 0),
      0
    );
    if (questionTypeScoreSum !== (values.totalScore || 0)) {
      errors.push(`题型总分 (${questionTypeScoreSum}分) 与设定总分 (${values.totalScore || 0}分) 不一致`);
    }

    // Validate difficulty distribution
    const difficulties = values.difficultyDistribution || [];
    const difficultySum = difficulties.reduce((sum, d) => sum + (d.percent || 0), 0);
    if (difficulties.length > 0 && difficultySum !== 100) {
      errors.push(`难度比例之和为 ${difficultySum}%，必须等于 100%`);
    }

    // Validate duration
    if (!values.duration || values.duration < 1) {
      errors.push('请设置考试时长');
    }

    setValidationErrors(errors);
    return errors.length === 0;
  }

  async function handleGenerate() {
    try {
      const values = await form.validateFields();
      if (!validateForm(values)) {
        message.warning('参数校验未通过，请检查表单');
        return;
      }

      setTaskId(null);
      setGeneratedExamId(null);
      setPreviewContent('');
      setValidationErrors([]);

      const payload = {
        courseId: values.courseId,
        examName: values.examName,
        totalScore: values.totalScore,
        duration: values.duration,
        questionTypes: (values.questionTypes || []).map((qt) => ({
          type: qt.type,
          count: qt.count,
          score: qt.score,
        })),
        difficultyDistribution: (values.difficultyDistribution || []).map((dd) => ({
          level: dd.level,
          percent: dd.percent,
        })),
        specialRequirements: values.specialRequirements || '',
      };

      const res = await aiApi.generateExam(payload);
      const resultTaskId = res?.data?.taskId || res?.taskId;
      if (resultTaskId) {
        setTaskId(resultTaskId);
        message.info('试卷生成任务已提交，正在处理...');
      } else {
        // Direct result
        setPreviewContent(JSON.stringify(res?.data || res, null, 2));
        setPreviewVisible(true);
      }
    } catch (err) {
      if (err.errorFields) return;
      message.error(err.message || '提交失败');
    }
  }

  return (
    <div>
      <PageHeader
        title="智能组卷"
        subtitle="AI 辅助生成考试试卷"
      />

      {validationErrors.length > 0 && (
        <Alert
          type="warning"
          showIcon
          icon={<WarningOutlined />}
          message="参数校验不通过"
          description={
            <ul style={{ margin: 0, paddingLeft: 20 }}>
              {validationErrors.map((e, i) => <li key={i}>{e}</li>)}
            </ul>
          }
          style={{ marginBottom: 16 }}
          closable
        />
      )}

      <Row gutter={24}>
        <Col xs={24} lg={14}>
          <Card title={<Space><RobotOutlined />组卷配置</Space>}>
            <Form
              form={form}
              layout="vertical"
              initialValues={{
                totalScore: 100,
                duration: 120,
                questionTypes: [
                  { type: 'CHOICE', count: 10, score: 3 },
                  { type: 'JUDGE', count: 5, score: 2 },
                  { type: 'FILL_BLANK', count: 5, score: 4 },
                  { type: 'ESSAY', count: 3, score: 10 },
                ],
                difficultyDistribution: [
                  { level: 'EASY', percent: 30 },
                  { level: 'MEDIUM', percent: 50 },
                  { level: 'HARD', percent: 20 },
                ],
              }}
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

              <Row gutter={16}>
                <Col span={12}>
                  <Form.Item
                    name="examName"
                    label="试卷名称"
                    rules={[{ required: true, message: '请输入试卷名称' }]}
                  >
                    <Input placeholder="例如：期中考试" maxLength={100} />
                  </Form.Item>
                </Col>
                <Col span={6}>
                  <Form.Item
                    name="totalScore"
                    label="总分"
                    rules={[{ required: true, message: '请输入总分' }]}
                  >
                    <InputNumber min={10} max={200} style={{ width: '100%' }} />
                  </Form.Item>
                </Col>
                <Col span={6}>
                  <Form.Item
                    name="duration"
                    label="时长(分钟)"
                    rules={[{ required: true, message: '请输入时长' }]}
                  >
                    <InputNumber min={5} max={360} style={{ width: '100%' }} />
                  </Form.Item>
                </Col>
              </Row>

              <Divider orientation="left" orientationMargin={0}>
                <Text strong>题型配置</Text>
              </Divider>

              <Form.List name="questionTypes">
                {(fields, { add, remove }) => (
                  <>
                    {fields.map(({ key, name, ...restField }, index) => (
                      <Row key={key} gutter={8} style={{ marginBottom: 8 }} align="middle">
                        <Col span={7}>
                          <Form.Item
                            {...restField}
                            name={[name, 'type']}
                            rules={[{ required: true, message: '请选择题型' }]}
                            style={{ marginBottom: 0 }}
                          >
                            <Select placeholder="题型">
                              {QUESTION_TYPE_OPTIONS.map((o) => (
                                <Option key={o.value} value={o.value}>{o.label}</Option>
                              ))}
                            </Select>
                          </Form.Item>
                        </Col>
                        <Col span={5}>
                          <Form.Item
                            {...restField}
                            name={[name, 'count']}
                            rules={[{ required: true, message: '数量' }]}
                            style={{ marginBottom: 0 }}
                          >
                            <InputNumber min={1} max={100} placeholder="题数" style={{ width: '100%' }} />
                          </Form.Item>
                        </Col>
                        <Col span={5}>
                          <Form.Item
                            {...restField}
                            name={[name, 'score']}
                            rules={[{ required: true, message: '分值' }]}
                            style={{ marginBottom: 0 }}
                          >
                            <InputNumber min={1} max={50} placeholder="每题分" style={{ width: '100%' }} />
                          </Form.Item>
                        </Col>
                        <Col span={5}>
                          <Text type="secondary">
                            小计：<Text strong>{
                              (form.getFieldValue(['questionTypes', name, 'count']) || 0) *
                              (form.getFieldValue(['questionTypes', name, 'score']) || 0)
                            }</Text>分
                          </Text>
                        </Col>
                        <Col span={2}>
                          {fields.length > 1 && (
                            <Button
                              type="text"
                              danger
                              icon={<DeleteOutlined />}
                              onClick={() => remove(name)}
                            />
                          )}
                        </Col>
                      </Row>
                    ))}
                    <Form.Item>
                      <Button
                        type="dashed"
                        icon={<PlusOutlined />}
                        onClick={() => add({ type: undefined, count: 1, score: 1 })}
                        block
                      >
                        添加题型
                      </Button>
                    </Form.Item>
                  </>
                )}
              </Form.List>

              <Divider orientation="left" orientationMargin={0}>
                <Text strong>难度分布</Text>
              </Divider>

              <Form.List name="difficultyDistribution">
                {(fields, { add, remove }) => (
                  <>
                    {fields.map(({ key, name, ...restField }, index) => (
                      <Row key={key} gutter={8} style={{ marginBottom: 8 }} align="middle">
                        <Col span={8}>
                          <Form.Item
                            {...restField}
                            name={[name, 'level']}
                            rules={[{ required: true, message: '请选择' }]}
                            style={{ marginBottom: 0 }}
                          >
                            <Select placeholder="难度">
                              {DIFFICULTY_OPTIONS.map((o) => (
                                <Option key={o.value} value={o.value}>{o.label}</Option>
                              ))}
                            </Select>
                          </Form.Item>
                        </Col>
                        <Col span={7}>
                          <Form.Item
                            {...restField}
                            name={[name, 'percent']}
                            rules={[{ required: true, message: '比例' }]}
                            style={{ marginBottom: 0 }}
                          >
                            <InputNumber
                              min={0}
                              max={100}
                              placeholder="百分比"
                              style={{ width: '100%' }}
                              formatter={(val) => `${val}%`}
                              parser={(val) => val.replace('%', '')}
                            />
                          </Form.Item>
                        </Col>
                        <Col span={7}>
                          <Progress
                            percent={form.getFieldValue(['difficultyDistribution', name, 'percent']) || 0}
                            size="small"
                            style={{ margin: 0 }}
                            showInfo={false}
                          />
                        </Col>
                        <Col span={2}>
                          {fields.length > 1 && (
                            <Button
                              type="text"
                              danger
                              icon={<DeleteOutlined />}
                              onClick={() => remove(name)}
                            />
                          )}
                        </Col>
                      </Row>
                    ))}
                    <Form.Item>
                      <Button
                        type="dashed"
                        icon={<PlusOutlined />}
                        onClick={() => add({ level: undefined, percent: 0 })}
                        block
                      >
                        添加难度级别
                      </Button>
                    </Form.Item>
                  </>
                )}
              </Form.List>

              <Form.Item name="specialRequirements" label="特殊要求（可选）">
                <TextArea
                  rows={3}
                  placeholder="例如：侧重应用题、减少选择题数量、包含计算题..."
                />
              </Form.Item>

              <Divider />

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
                  {isProcessing ? '生成中...' : '开始生成试卷'}
                </Button>
              </Form.Item>
            </Form>
          </Card>
        </Col>

        <Col xs={24} lg={10}>
          {/* Progress */}
          {taskId && (
            <Card title="生成进度" style={{ marginBottom: 16 }}>
              {isProcessing && (
                <div style={{ textAlign: 'center', padding: '20px 0' }}>
                  <Progress
                    type="circle"
                    percent={taskProgress}
                    status="active"
                    size={120}
                  />
                  <div style={{ marginTop: 16 }}>
                    <Text type="secondary">{taskMessage || '正在生成试卷...'}</Text>
                  </div>
                </div>
              )}

              {isCompleted && (
                <Result
                  status="success"
                  title="试卷生成完成"
                  extra={
                    <Button
                      type="primary"
                      icon={<EyeOutlined />}
                      onClick={() => setPreviewVisible(true)}
                    >
                      预览试卷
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
                    <Button icon={<ReloadOutlined />} onClick={handleGenerate}>
                      重新生成
                    </Button>
                  }
                />
              )}
            </Card>
          )}

          {/* Tips */}
          <Card title="组卷说明">
            <Collapse ghost defaultActiveKey={['1']}>
              <Panel header="题型配置" key="1">
                <Text type="secondary">
                  可配置多种题型，每种题型可设定题数和每题分值。系统会自动计算题型小计。
                </Text>
              </Panel>
              <Panel header="难度分布" key="2">
                <Text type="secondary">
                  设置简单、中等、困难题目的比例，所有难度比例之和必须为 100%。
                </Text>
              </Panel>
              <Panel header="校验规则" key="3">
                <Text type="secondary">
                  • 题型总分必须等于设定总分<br />
                  • 难度比例之和必须为 100%<br />
                  • 考试时长应在 5-360 分钟之间
                </Text>
              </Panel>
              <Panel header="生成后操作" key="4">
                <Text type="secondary">
                  试卷生成完成后可预览内容，确认后可在考试管理中发布。
                </Text>
              </Panel>
            </Collapse>
          </Card>
        </Col>
      </Row>

      {/* Preview Modal */}
      <Modal
        title="试卷预览"
        open={previewVisible}
        onCancel={() => setPreviewVisible(false)}
        footer={
          <Space>
            <Button onClick={() => setPreviewVisible(false)}>关闭</Button>
            {generatedExamId && (
              <Button
                type="primary"
                icon={<FileTextOutlined />}
                loading={publishing}
                onClick={async () => {
                  setPublishing(true);
                  try {
                    await examApi.publishExam(generatedExamId);
                    message.success('考试已发布');
                    setPreviewVisible(false);
                  } catch {
                    message.error('发布失败，请重试');
                  } finally {
                    setPublishing(false);
                  }
                }}
              >
                确认发布
              </Button>
            )}
          </Space>
        }
        width={800}
      >
        <div style={{ minHeight: 300, maxHeight: '60vh', overflow: 'auto' }}>
          {previewContent ? (
            typeof previewContent === 'string' ? (
              <div style={{ whiteSpace: 'pre-wrap' }}>{previewContent}</div>
            ) : (
              <pre style={{ whiteSpace: 'pre-wrap', fontFamily: 'inherit' }}>
                {JSON.stringify(previewContent, null, 2)}
              </pre>
            )
          ) : (
            <div style={{ textAlign: 'center', padding: 40 }}>
              <Spin />
            </div>
          )}
        </div>
      </Modal>
    </div>
  );
}
