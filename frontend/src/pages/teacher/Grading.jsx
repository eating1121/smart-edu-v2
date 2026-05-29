import React, { useState, useEffect, useCallback } from 'react';
import {
  Card, Table, Button, Select, Space, Tag, Typography, message,
  Modal, Descriptions, InputNumber, Divider, Progress, Spin,
  Empty, Tooltip, Row, Col, Statistic, Result,
} from 'antd';
import {
  CheckCircleOutlined, RobotOutlined, UserOutlined,
  FileSearchOutlined, ReloadOutlined, ArrowLeftOutlined,
  WarningOutlined,
} from '@ant-design/icons';
import PageHeader from '../../components/common/PageHeader';
import EmptyState from '../../components/common/EmptyState';
import examApi from '../../api/examApi';
import courseApi from '../../api/courseApi';
import { formatDate, formatDuration } from '../../utils/date';

const { Text, Title } = Typography;
const { Option } = Select;

const DIMENSIONS = [
  { key: 'correctness', label: '正确性', weight: 40, color: '#1677ff' },
  { key: 'completeness', label: '完整性', weight: 30, color: '#52c41a' },
  { key: 'clarity', label: '清晰度', weight: 20, color: '#faad14' },
  { key: 'expression', label: '表达规范', weight: 10, color: '#722ed1' },
];

const GRADING_STATUS_MAP = {
  UNGRADED: { color: 'default', text: '未批改' },
  GRADING: { color: 'processing', text: '批改中' },
  GRADED: { color: 'success', text: '已批改' },
  PARTIAL: { color: 'warning', text: '部分批改' },
};

export default function TeacherGrading() {
  // View state: 'exams' -> 'submissions' -> 'grading'
  const [view, setView] = useState('exams');
  const [exams, setExams] = useState([]);
  const [submissions, setSubmissions] = useState([]);
  const [selectedExam, setSelectedExam] = useState(null);
  const [selectedSubmission, setSelectedSubmission] = useState(null);
  const [courses, setCourses] = useState([]);
  const [selectedCourse, setSelectedCourse] = useState(null);
  const [loading, setLoading] = useState(false);
  const [aiGrading, setAiGrading] = useState(false);
  const [saving, setSaving] = useState(false);

  // Grading form state
  const [grades, setGrades] = useState({});

  const fetchExams = useCallback(async () => {
    setLoading(true);
    try {
      const params = { page: 1, size: 100 };
      if (selectedCourse) params.courseId = selectedCourse;
      const res = await examApi.getExams(params);
      const data = res?.data?.content || res?.data || res || [];
      setExams(Array.isArray(data) ? data : []);
    } catch (err) {
      message.error(err.message || '获取考试列表失败');
    } finally {
      setLoading(false);
    }
  }, [selectedCourse]);

  const fetchSubmissions = useCallback(async (examId) => {
    if (!examId) return;
    setLoading(true);
    try {
      const res = await examApi.getSubmissions(examId, { page: 1, size: 100 });
      const data = res?.data?.content || res?.data || res || [];
      setSubmissions(Array.isArray(data) ? data : []);
    } catch (err) {
      message.error(err.message || '获取提交列表失败');
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchCourses = useCallback(async () => {
    try {
      const res = await courseApi.getMyCourses({ page: 1, size: 100 });
      const data = res?.data?.content || res?.data || res || [];
      setCourses(Array.isArray(data) ? data : []);
    } catch {
      // silently fail
    }
  }, []);

  useEffect(() => {
    fetchCourses();
    fetchExams();
  }, [fetchCourses, fetchExams]);

  const handleSelectExam = (exam) => {
    setSelectedExam(exam);
    setView('submissions');
    fetchSubmissions(exam.id);
  };

  const handleSelectSubmission = async (submission) => {
    setSelectedSubmission(submission);
    setView('grading');
    // Initialize grades from existing or defaults
    const initialGrades = {};
    DIMENSIONS.forEach((dim) => {
      initialGrades[dim.key] = submission.grades?.[dim.key] ?? 0;
    });
    setGrades(initialGrades);
  };

  const handleBack = () => {
    if (view === 'grading') {
      setView('submissions');
      setSelectedSubmission(null);
    } else if (view === 'submissions') {
      setView('exams');
      setSelectedExam(null);
      setSubmissions([]);
    }
  };

  const handleGradeChange = (dimKey, value) => {
    setGrades((prev) => ({ ...prev, [dimKey]: value }));
  };

  const calculateWeightedScore = () => {
    let total = 0;
    DIMENSIONS.forEach((dim) => {
      total += (grades[dim.key] || 0) * (dim.weight / 100);
    });
    return Math.round(total * 10) / 10;
  };

  const handleSaveGrade = async () => {
    if (!selectedExam || !selectedSubmission) return;
    setSaving(true);
    try {
      const payload = {
        dimensions: DIMENSIONS.map((dim) => ({
          name: dim.key,
          score: grades[dim.key] || 0,
          maxScore: 100,
          weight: dim.weight,
        })),
        totalScore: calculateWeightedScore(),
        comment: '',
      };
      await examApi.gradeSubmission(
        selectedExam.id,
        selectedSubmission.studentId || selectedSubmission.userId,
        payload
      );
      message.success('评分保存成功');
      fetchSubmissions(selectedExam.id);
      setView('submissions');
      setSelectedSubmission(null);
    } catch (err) {
      message.error(err.message || '保存评分失败');
    } finally {
      setSaving(false);
    }
  };

  const handleAIGrading = async () => {
    if (!selectedExam) return;
    setAiGrading(true);
    try {
      await examApi.triggerAIGrading(selectedExam.id);
      message.success('AI 批改任务已提交');
      // Poll for completion
      const pollInterval = setInterval(async () => {
        try {
          const res = await examApi.getSubmissions(selectedExam.id, { page: 1, size: 100 });
          const data = res?.data?.content || res?.data || res || [];
          const list = Array.isArray(data) ? data : [];
          setSubmissions(list);
          const allGraded = list.every(
            (s) => s.gradingStatus === 'GRADED' || s.status === 'GRADED'
          );
          if (allGraded) {
            clearInterval(pollInterval);
            setAiGrading(false);
            message.success('AI 批改完成');
          }
        } catch {
          clearInterval(pollInterval);
          setAiGrading(false);
        }
      }, 3000);
    } catch (err) {
      message.error(err.message || 'AI 批改触发失败');
      setAiGrading(false);
    }
  };

  const examColumns = [
    {
      title: '考试名称',
      dataIndex: 'title',
      key: 'title',
      render: (text, record) => (
        <a onClick={() => handleSelectExam(record)}>{text || record.name}</a>
      ),
    },
    {
      title: '课程',
      dataIndex: 'courseName',
      key: 'courseName',
      width: 140,
      ellipsis: true,
    },
    {
      title: '提交人数',
      dataIndex: 'submissionCount',
      key: 'submissionCount',
      width: 100,
      render: (val) => val ?? '-',
    },
    {
      title: '待批改',
      dataIndex: 'ungradedCount',
      key: 'ungradedCount',
      width: 90,
      render: (val) => (
        <Text style={{ color: val > 0 ? '#ff4d4f' : '#52c41a', fontWeight: val > 0 ? 600 : 400 }}>
          {val ?? 0}
        </Text>
      ),
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      width: 90,
      render: (val) => {
        const map = {
          PENDING: { color: 'default', text: '待开始' },
          IN_PROGRESS: { color: 'processing', text: '进行中' },
          COMPLETED: { color: 'success', text: '已结束' },
          GRADED: { color: 'green', text: '已批改' },
        };
        const info = map[val] || { color: 'default', text: val };
        return <Tag color={info.color}>{info.text}</Tag>;
      },
    },
    {
      title: '考试时间',
      dataIndex: 'examDate',
      key: 'examDate',
      width: 160,
      render: (val) => formatDate(val),
    },
  ];

  const submissionColumns = [
    {
      title: '学生姓名',
      dataIndex: 'studentName',
      key: 'studentName',
      render: (text, record) => (
        <Space>
          <UserOutlined />
          <a onClick={() => handleSelectSubmission(record)}>{text || record.userName || '未知'}</a>
        </Space>
      ),
    },
    {
      title: '提交时间',
      dataIndex: 'submittedAt',
      key: 'submittedAt',
      width: 160,
      render: (val) => formatDate(val),
    },
    {
      title: '批改状态',
      dataIndex: 'gradingStatus',
      key: 'gradingStatus',
      width: 100,
      render: (val, record) => {
        const status = val || record.status;
        const info = GRADING_STATUS_MAP[status] || { color: 'default', text: status };
        return <Tag color={info.color}>{info.text}</Tag>;
      },
    },
    {
      title: '得分',
      dataIndex: 'totalScore',
      key: 'totalScore',
      width: 80,
      render: (val, record) => {
        if (val === undefined || val === null) return '-';
        const max = record.maxScore || 100;
        return (
          <Text strong style={{ color: val >= max * 0.6 ? '#52c41a' : '#ff4d4f' }}>
            {val}/{max}
          </Text>
        );
      },
    },
    {
      title: '操作',
      key: 'action',
      width: 100,
      render: (_, record) => (
        <Button
          type="link"
          size="small"
          icon={<FileSearchOutlined />}
          onClick={() => handleSelectSubmission(record)}
        >
          {record.gradingStatus === 'GRADED' || record.status === 'GRADED' ? '查看' : '批改'}
        </Button>
      ),
    },
  ];

  const renderGradeView = () => {
    if (!selectedSubmission) {
      return <Empty description="请选择一个学生" />;
    }

    const weightedScore = calculateWeightedScore();

    return (
      <div>
        {/* Student Info */}
        <Card size="small" style={{ marginBottom: 16 }}>
          <Row gutter={16} align="middle">
            <Col>
              <UserOutlined style={{ fontSize: 24, color: '#1677ff' }} />
            </Col>
            <Col flex="auto">
              <Text strong style={{ fontSize: 16 }}>
                {selectedSubmission.studentName || selectedSubmission.userName || '未知学生'}
              </Text>
              <br />
              <Text type="secondary">
                提交时间：{formatDate(selectedSubmission.submittedAt)}
              </Text>
            </Col>
            <Col>
              <Statistic
                title="加权总分"
                value={weightedScore}
                suffix="/ 100"
                valueStyle={{
                  color: weightedScore >= 60 ? '#52c41a' : '#ff4d4f',
                  fontSize: 24,
                }}
              />
            </Col>
          </Row>
        </Card>

        {/* Dimension Scoring */}
        <Card title="四维评分" style={{ marginBottom: 16 }}>
          {DIMENSIONS.map((dim) => (
            <div key={dim.key} style={{ marginBottom: 16 }}>
              <Row gutter={16} align="middle">
                <Col span={6}>
                  <Space>
                    <Text>{dim.label}</Text>
                    <Tag color="blue" style={{ fontSize: 10 }}>{dim.weight}%</Tag>
                  </Space>
                </Col>
                <Col span={10}>
                  <Progress
                    percent={grades[dim.key] || 0}
                    strokeColor={dim.color}
                    format={(pct) => `${pct}分`}
                  />
                </Col>
                <Col span={4}>
                  <InputNumber
                    min={0}
                    max={100}
                    value={grades[dim.key]}
                    onChange={(val) => handleGradeChange(dim.key, val)}
                    style={{ width: '100%' }}
                    formatter={(val) => `${val}分`}
                    parser={(val) => val.replace('分', '')}
                  />
                </Col>
                <Col span={4}>
                  <Text type="secondary">
                    加权：{Math.round(((grades[dim.key] || 0) * dim.weight) / 100 * 10) / 10}分
                  </Text>
                </Col>
              </Row>
            </div>
          ))}
        </Card>

        {/* Summary */}
        <Card size="small" style={{ marginBottom: 16 }}>
          <Row gutter={16}>
            <Col span={6}>
              <Statistic title="原始总分" value={Object.values(grades).reduce((a, b) => a + (b || 0), 0)} suffix="/ 400" />
            </Col>
            <Col span={6}>
              <Statistic
                title="加权得分"
                value={weightedScore}
                suffix="/ 100"
                valueStyle={{ color: '#1677ff' }}
              />
            </Col>
            <Col span={6}>
              <Statistic
                title="等级"
                value={weightedScore >= 90 ? '优秀' : weightedScore >= 75 ? '良好' : weightedScore >= 60 ? '及格' : '不及格'}
                valueStyle={{
                  color: weightedScore >= 90 ? '#52c41a' : weightedScore >= 60 ? '#faad14' : '#ff4d4f',
                }}
              />
            </Col>
          </Row>
        </Card>

        {/* Actions */}
        <div style={{ textAlign: 'right' }}>
          <Space>
            <Button onClick={() => setView('submissions')}>取消</Button>
            <Button
              type="primary"
              icon={<CheckCircleOutlined />}
              onClick={handleSaveGrade}
              loading={saving}
            >
              保存评分
            </Button>
          </Space>
        </div>
      </div>
    );
  };

  return (
    <div>
      <PageHeader
        title="智能批改"
        subtitle="多维度 AI 辅助批改学生答卷"
        extra={
          view !== 'exams' ? (
            <Button icon={<ArrowLeftOutlined />} onClick={handleBack}>
              返回{view === 'grading' ? '提交列表' : '考试列表'}
            </Button>
          ) : (
            <Space>
              <Select
                allowClear
                placeholder="按课程筛选"
                style={{ width: 200 }}
                value={selectedCourse}
                onChange={(val) => setSelectedCourse(val)}
              >
                {courses.map((c) => (
                  <Option key={c.id} value={c.id}>{c.name}</Option>
                ))}
              </Select>
            </Space>
          )
        }
      />

      <Card>
        {/* Exam List View */}
        {view === 'exams' && (
          <>
            {exams.length === 0 && !loading ? (
              <EmptyState description="暂无考试" />
            ) : (
              <Table
                dataSource={exams}
                columns={examColumns}
                rowKey="id"
                loading={loading}
                pagination={{
                  showSizeChanger: true,
                  showTotal: (total) => `共 ${total} 场考试`,
                  defaultPageSize: 20,
                }}
              />
            )}
          </>
        )}

        {/* Submissions List View */}
        {view === 'submissions' && selectedExam && (
          <>
            <div style={{ marginBottom: 16 }}>
              <Space>
                <Text strong style={{ fontSize: 16 }}>{selectedExam.title || selectedExam.name}</Text>
                <Tag color="blue">共 {submissions.length} 份提交</Tag>
                <Button
                  icon={<RobotOutlined />}
                  onClick={handleAIGrading}
                  loading={aiGrading}
                  type="primary"
                  ghost
                >
                  AI 批量批改
                </Button>
              </Space>
            </div>
            {submissions.length === 0 && !loading ? (
              <EmptyState description="暂无学生提交" />
            ) : (
              <Table
                dataSource={submissions}
                columns={submissionColumns}
                rowKey={(record) => record.id || record.studentId || record.userId}
                loading={loading}
                pagination={{
                  showSizeChanger: true,
                  showTotal: (total) => `共 ${total} 份提交`,
                  defaultPageSize: 20,
                }}
              />
            )}
          </>
        )}

        {/* Grading Detail View */}
        {view === 'grading' && renderGradeView()}
      </Card>
    </div>
  );
}
