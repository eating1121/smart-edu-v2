import React, { useState, useEffect, useCallback } from 'react';
import {
  Card, Table, Tag, Button, Select, Space, Typography, Modal, Radio,
  Input, message, Empty, Result, Tooltip,
} from 'antd';
import {
  ReloadOutlined, FilterOutlined, CheckCircleOutlined,
  CloseCircleOutlined, EyeOutlined, RobotOutlined,
} from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import examApi from '../../api/examApi';
import userApi from '../../api/userApi';
import Loading from '../../components/common/Loading';
import EmptyState from '../../components/common/EmptyState';
import PageHeader from '../../components/common/PageHeader';
import { formatDate } from '../../utils/date';

const { Text, Paragraph } = Typography;
const { TextArea } = Input;

export default function WrongQuestions() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [questions, setQuestions] = useState([]);
  const [courses, setCourses] = useState([]);
  const [exams, setExams] = useState([]);

  // Filters
  const [filterCourse, setFilterCourse] = useState(undefined);
  const [filterExam, setFilterExam] = useState(undefined);
  const [filterType, setFilterType] = useState(undefined);

  // Retry modal
  const [retryModalOpen, setRetryModalOpen] = useState(false);
  const [retryQuestion, setRetryQuestion] = useState(null);
  const [retryAnswer, setRetryAnswer] = useState('');
  const [retryResult, setRetryResult] = useState(null);
  const [retrying, setRetrying] = useState(false);

  // Load courses for filter
  useEffect(() => {
    if (!user?.userId) return;
    (async () => {
      try {
        const res = await userApi.getStudentCourses(user.userId);
        setCourses(Array.isArray(res.data) ? res.data : []);
      } catch { /* handled */ }
    })();
  }, [user?.userId]);

  // Load exams for filter
  useEffect(() => {
    if (!filterCourse) {
      setExams([]);
      return;
    }
    (async () => {
      try {
        const res = await userApi.getStudentExams(user.userId, { courseId: filterCourse });
        setExams(Array.isArray(res.data) ? res.data : []);
      } catch { /* handled */ }
    })();
  }, [filterCourse, user?.userId]);

  const fetchWrongQuestions = useCallback(async () => {
    if (!user?.userId) return;
    setLoading(true);
    try {
      const params = {};
      if (filterCourse) params.courseId = filterCourse;
      if (filterExam) params.examId = filterExam;
      if (filterType) params.type = filterType;
      const res = await examApi.getWrongQuestions(user.userId, params);
      setQuestions(Array.isArray(res.data) ? res.data : []);
    } catch {
      // handled by interceptor
    } finally {
      setLoading(false);
    }
  }, [user?.userId, filterCourse, filterExam, filterType]);

  useEffect(() => {
    fetchWrongQuestions();
  }, [fetchWrongQuestions]);

  const handleRetry = async () => {
    if (!retryQuestion) return;
    setRetrying(true);
    try {
      const questionId = retryQuestion.questionId || retryQuestion.id;
      const res = await examApi.retryWrongQuestion(user.userId, questionId);
      setRetryResult(res.data || { correct: true });
      message.success('已提交重做');
    } catch (err) {
      message.error('重做提交失败: ' + (err.message || '请重试'));
    } finally {
      setRetrying(false);
    }
  };

  const openRetryModal = (question) => {
    setRetryQuestion(question);
    setRetryAnswer('');
    setRetryResult(null);
    setRetryModalOpen(true);
  };

  const closeRetryModal = () => {
    setRetryModalOpen(false);
    setRetryQuestion(null);
    setRetryAnswer('');
    setRetryResult(null);
  };

  const columns = [
    {
      title: '题目', dataIndex: 'content', key: 'content', ellipsis: true,
      render: (text, record) => (
        <Tooltip title={text || record.questionText || record.stem}>
          <Text style={{ maxWidth: 300, display: 'inline-block' }}>
            {text || record.questionText || record.stem || '题目内容'}
          </Text>
        </Tooltip>
      ),
    },
    {
      title: '类型', dataIndex: 'type', key: 'type', width: 80,
      render: (type) => {
        const typeMap = {
          CHOICE: '选择题', JUDGE: '判断题', FILL_BLANK: '填空题',
          ESSAY: '解答题', SUBJECTIVE: '主观题', MULTIPLE_CHOICE: '多选题',
        };
        return <Tag>{typeMap[type] || type || '未知'}</Tag>;
      },
    },
    {
      title: '我的答案', dataIndex: 'studentAnswer', key: 'studentAnswer', width: 120,
      render: (val) => val || <Text type="secondary">未作答</Text>,
    },
    {
      title: '正确答案', dataIndex: 'correctAnswer', key: 'correctAnswer', width: 120,
      render: (val) => val || '-',
    },
    {
      title: '错误次数', dataIndex: 'errorCount', key: 'errorCount', width: 80, align: 'center',
      render: (val) => (
        <Tag color={val >= 3 ? 'red' : val >= 2 ? 'orange' : 'blue'}>
          {val || 1} 次
        </Tag>
      ),
    },
    {
      title: '掌握状态', dataIndex: 'masteryStatus', key: 'masteryStatus', width: 100,
      render: (status, record) => {
        if (status === 'MASTERED') return <Tag icon={<CheckCircleOutlined />} color="success">已掌握</Tag>;
        if (status === 'NEED_REINFORCE') return <Tag icon={<ReloadOutlined />} color="warning">需强化</Tag>;
        if (record.errorCount >= 3) return <Tag color="red">需重点复习</Tag>;
        return <Tag color="default">待复习</Tag>;
      },
    },
    {
      title: '所属考试', dataIndex: 'examName', key: 'examName', width: 150, ellipsis: true,
    },
    {
      title: '错题时间', dataIndex: 'lastWrongAt', key: 'lastWrongAt', width: 140,
      render: (v) => v ? formatDate(v) : '-',
    },
    {
      title: '操作', key: 'action', width: 100,
      render: (_, record) => (
        <Space>
          <Button
            type="primary"
            size="small"
            icon={<ReloadOutlined />}
            onClick={() => openRetryModal(record)}
          >
            重做
          </Button>
          <Tooltip title="AI练习分析">
            <Button
              size="small"
              icon={<RobotOutlined />}
              onClick={() => navigate(`/student/practice-assistant?examId=${record.examId}&questionId=${record.questionId || record.id}`)}
            />
          </Tooltip>
        </Space>
      ),
    },
  ];

  return (
    <div>
      <PageHeader title="错题本" subtitle="Review and practice wrong questions" />

      {/* Filters */}
      <Card style={{ marginBottom: 16 }}>
        <Space wrap>
          <Select
            placeholder="按课程筛选"
            value={filterCourse}
            onChange={setFilterCourse}
            allowClear
            style={{ width: 180 }}
          >
            {courses.map((c) => (
              <Select.Option key={c.courseId} value={c.courseId}>{c.courseName}</Select.Option>
            ))}
          </Select>
          <Select
            placeholder="按考试筛选"
            value={filterExam}
            onChange={setFilterExam}
            allowClear
            style={{ width: 180 }}
            disabled={!filterCourse}
          >
            {exams.map((e) => (
              <Select.Option key={e.examId} value={e.examId}>{e.examName || e.title}</Select.Option>
            ))}
          </Select>
          <Select
            placeholder="按题型筛选"
            value={filterType}
            onChange={setFilterType}
            allowClear
            style={{ width: 140 }}
          >
            <Select.Option value="CHOICE">选择题</Select.Option>
            <Select.Option value="JUDGE">判断题</Select.Option>
            <Select.Option value="FILL_BLANK">填空题</Select.Option>
            <Select.Option value="ESSAY">解答题</Select.Option>
            <Select.Option value="MULTIPLE_CHOICE">多选题</Select.Option>
          </Select>
          <Button icon={<ReloadOutlined />} onClick={fetchWrongQuestions}>
            刷新
          </Button>
        </Space>
      </Card>

      {/* Questions Table */}
      <Card>
        <Table
          dataSource={questions}
          columns={columns}
          rowKey={(r) => r.questionId || r.id}
          loading={loading}
          pagination={{
            pageSize: 10,
            showSizeChanger: true,
            showTotal: (total) => `共 ${total} 道错题`,
          }}
          locale={{
            emptyText: (
              <Empty
                image={Empty.PRESENTED_IMAGE_SIMPLE}
                description={<Text type="secondary">暂无错题，继续保持！</Text>}
              />
            ),
          }}
        />
      </Card>

      {/* Retry Modal */}
      <Modal
        title="错题重做"
        open={retryModalOpen}
        onCancel={closeRetryModal}
        footer={null}
        width={600}
      >
        {retryQuestion && !retryResult && (
          <div>
            <div style={{ marginBottom: 16 }}>
              <Text strong>题目：</Text>
              <Paragraph style={{ whiteSpace: 'pre-wrap', marginTop: 8 }}>
                {retryQuestion.content || retryQuestion.questionText || retryQuestion.stem}
              </Paragraph>
            </div>

            {(retryQuestion.type === 'CHOICE' || retryQuestion.questionType === '选择题') && retryQuestion.options && (
              <Radio.Group onChange={(e) => setRetryAnswer(e.target.value)} value={retryAnswer}>
                <Space direction="vertical" style={{ width: '100%' }}>
                  {retryQuestion.options.map((opt, idx) => {
                    const optValue = typeof opt === 'string' ? opt : (opt.value || opt.key || opt.label);
                    const optLabel = typeof opt === 'string' ? opt : (opt.label || opt.value || opt.key);
                    return (
                      <Radio key={idx} value={optValue} style={{ padding: '8px 12px', border: '1px solid #e8e8e8', borderRadius: 8, width: '100%' }}>
                        {String.fromCharCode(65 + idx)}. {optLabel}
                      </Radio>
                    );
                  })}
                </Space>
              </Radio.Group>
            )}

            {retryQuestion.type === 'JUDGE' && (
              <Radio.Group onChange={(e) => setRetryAnswer(e.target.value)} value={retryAnswer}>
                <Space>
                  <Radio value="true" style={{ padding: '8px 24px', border: '1px solid #e8e8e8', borderRadius: 8 }}>正确</Radio>
                  <Radio value="false" style={{ padding: '8px 24px', border: '1px solid #e8e8e8', borderRadius: 8 }}>错误</Radio>
                </Space>
              </Radio.Group>
            )}

            {retryQuestion.type === 'FILL_BLANK' && (
              <Input
                value={retryAnswer}
                onChange={(e) => setRetryAnswer(e.target.value)}
                placeholder="请输入答案"
                style={{ maxWidth: 400 }}
              />
            )}

            {(retryQuestion.type === 'ESSAY' || retryQuestion.type === 'SUBJECTIVE') && (
              <TextArea
                value={retryAnswer}
                onChange={(e) => setRetryAnswer(e.target.value)}
                rows={4}
                placeholder="请输入你的解答"
              />
            )}

            <div style={{ marginTop: 24, textAlign: 'right' }}>
              <Space>
                <Button onClick={closeRetryModal}>取消</Button>
                <Button type="primary" onClick={handleRetry} loading={retrying}>
                  提交答案
                </Button>
              </Space>
            </div>
          </div>
        )}

        {retryResult && (
          <Result
            status={retryResult.correct ? 'success' : 'error'}
            title={retryResult.correct ? '回答正确！' : '回答错误'}
            subTitle={
              retryResult.correct
                ? '你已经掌握了这道题'
                : `正确答案: ${retryQuestion?.correctAnswer || retryResult.correctAnswer || '未知'}`
            }
            extra={
              <Space>
                <Button onClick={closeRetryModal}>关闭</Button>
                {!retryResult.correct && (
                  <Button type="primary" onClick={() => {
                    setRetryResult(null);
                    setRetryAnswer('');
                  }}>
                    再试一次
                  </Button>
                )}
              </Space>
            }
          />
        )}
      </Modal>
    </div>
  );
}
