import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Card, Descriptions, Tag, Button, Typography, Space, Divider,
  Table, Progress, Result, Alert, Tooltip,
} from 'antd';
import {
  CheckCircleOutlined, CloseCircleOutlined, RobotOutlined,
  ArrowLeftOutlined, MessageOutlined,
} from '@ant-design/icons';
import { useAuth } from '../../hooks/useAuth';
import examApi from '../../api/examApi';
import Loading from '../../components/common/Loading';
import EmptyState from '../../components/common/EmptyState';
import PageHeader from '../../components/common/PageHeader';
import { formatDate } from '../../utils/date';

const { Text, Title } = Typography;

export default function GradeDetail() {
  const { examId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [gradeDetail, setGradeDetail] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!examId || !user?.userId) return;
    (async () => {
      setLoading(true);
      setError(null);
      try {
        const res = await examApi.getStudentGradeDetail(user.userId, examId);
        setGradeDetail(res.data);
      } catch (err) {
        setError(err.message || '加载成绩详情失败');
      } finally {
        setLoading(false);
      }
    })();
  }, [examId, user?.userId]);

  if (loading) return <Loading />;
  if (error) return <EmptyState description={error} actionText="返回成绩中心" onAction={() => navigate('/student/grades')} />;
  if (!gradeDetail) return <EmptyState description="暂无成绩数据" actionText="返回成绩中心" onAction={() => navigate('/student/grades')} />;

  const totalScore = gradeDetail.totalScore || gradeDetail.total || 0;
  const gotScore = gradeDetail.score || gradeDetail.gotScore || 0;
  const pct = totalScore > 0 ? Math.round((gotScore / totalScore) * 100) : 0;
  const questions = gradeDetail.questions || gradeDetail.details || [];

  // Grade statistics
  const correctCount = questions.filter((q) => q.isCorrect || q.correct).length;
  const wrongCount = questions.filter((q) => !q.isCorrect && q.correct !== undefined).length;
  const subjectiveCount = questions.filter((q) => q.type === 'ESSAY' || q.type === 'SUBJECTIVE' || q.questionType === '解答题').length;

  const questionColumns = [
    {
      title: '#', key: 'index', width: 50,
      render: (_, __, idx) => idx + 1,
    },
    {
      title: '题目内容', dataIndex: 'content', key: 'content', ellipsis: true,
      render: (text, record) => (
        <Tooltip title={text || record.questionText || record.stem}>
          <Text style={{ maxWidth: 300, display: 'inline-block', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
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
      title: '你的答案', dataIndex: 'studentAnswer', key: 'studentAnswer', width: 120,
      render: (val) => val || <Text type="secondary">未作答</Text>,
    },
    {
      title: '正确答案', dataIndex: 'correctAnswer', key: 'correctAnswer', width: 120,
      render: (val, record) => {
        if ((record.type === 'ESSAY' || record.type === 'SUBJECTIVE')) return '-';
        return val || '-';
      },
    },
    {
      title: '结果', dataIndex: 'isCorrect', key: 'isCorrect', width: 80, align: 'center',
      render: (correct, record) => {
        if ((record.type === 'ESSAY' || record.type === 'SUBJECTIVE')) return '-';
        if (correct === undefined) return '-';
        return correct
          ? <CheckCircleOutlined style={{ color: '#52c41a', fontSize: 18 }} />
          : <CloseCircleOutlined style={{ color: '#ff4d4f', fontSize: 18 }} />;
      },
    },
    {
      title: '得分', dataIndex: 'score', key: 'score', width: 80, align: 'center',
      render: (score, record) => {
        if (score === undefined) return '-';
        const full = record.totalScore || record.fullScore;
        return <Text strong>{score}{full ? `/${full}` : ''}</Text>;
      },
    },
    {
      title: 'AI批注', key: 'aiComment', width: 100,
      render: (_, record) => {
        if (!record.aiComment && !record.aiScore) return '-';
        return (
          <Tooltip title={record.aiComment || `AI评分: ${record.aiScore}`}>
            <RobotOutlined style={{ color: '#1677ff', cursor: 'pointer' }} />
          </Tooltip>
        );
      },
    },
    {
      title: '教师评语', key: 'teacherComment', width: 100,
      render: (_, record) => {
        if (!record.teacherComment) return '-';
        return (
          <Tooltip title={record.teacherComment}>
            <MessageOutlined style={{ color: '#52c41a', cursor: 'pointer' }} />
          </Tooltip>
        );
      },
    },
    {
      title: '操作', key: 'action', width: 80,
      render: (_, record) => (
        <Button
          type="link"
          size="small"
          onClick={() => navigate(`/student/practice-assistant?examId=${examId}&questionId=${record.questionId || record.id}`)}
        >
          练习
        </Button>
      ),
    },
  ];

  return (
    <div>
      <PageHeader
        title={gradeDetail.examName || '成绩详情'}
        subtitle={gradeDetail.courseName}
        extra={
          <Space>
            <Button icon={<ArrowLeftOutlined />} onClick={() => navigate('/student/grades')}>
              返回成绩中心
            </Button>
          </Space>
        }
      />

      {/* Score Overview */}
      <Card style={{ marginBottom: 16 }}>
        <div style={{ textAlign: 'center', padding: '20px 0' }}>
          <Title level={3} style={{ margin: 0, color: pct >= 80 ? '#52c41a' : pct >= 60 ? '#faad14' : '#ff4d4f' }}>
            {gotScore} <Text style={{ fontSize: 16, color: '#999' }}>/ {totalScore}</Text>
          </Title>
          <Progress
            type="circle"
            percent={pct}
            strokeColor={pct >= 80 ? '#52c41a' : pct >= 60 ? '#faad14' : '#ff4d4f'}
            format={() => `${pct}%`}
            style={{ marginTop: 12 }}
          />
        </div>

        <Descriptions column={{ xs: 1, sm: 3 }} style={{ marginTop: 16 }}>
          {gradeDetail.examName && <Descriptions.Item label="考试名称">{gradeDetail.examName}</Descriptions.Item>}
          {gradeDetail.courseName && <Descriptions.Item label="课程">{gradeDetail.courseName}</Descriptions.Item>}
          {gradeDetail.submittedAt && <Descriptions.Item label="提交时间">{formatDate(gradeDetail.submittedAt)}</Descriptions.Item>}
          {gradeDetail.gradedAt && <Descriptions.Item label="批改时间">{formatDate(gradeDetail.gradedAt)}</Descriptions.Item>}
          <Descriptions.Item label="题目总数">{questions.length}</Descriptions.Item>
          <Descriptions.Item label="正确/错误">{correctCount}/{wrongCount}</Descriptions.Item>
          {subjectiveCount > 0 && <Descriptions.Item label="主观题">{subjectiveCount} 题</Descriptions.Item>}
          {gradeDetail.ranking && <Descriptions.Item label="排名">{gradeDetail.ranking}</Descriptions.Item>}
        </Descriptions>
      </Card>

      {/* Question Breakdown */}
      <Card title="题目详情">
        {questions.length > 0 ? (
          <Table
            dataSource={questions}
            columns={questionColumns}
            rowKey={(r) => r.questionId || r.id}
            pagination={false}
            size="middle"
            expandable={{
              expandedRowRender: (record) => (
                <div style={{ padding: '12px 0' }}>
                  <Text style={{ whiteSpace: 'pre-wrap', display: 'block', marginBottom: 8 }}>
                    <Text strong>题目：</Text>{record.content || record.questionText || record.stem}
                  </Text>
                  {record.aiComment && (
                    <Alert
                      icon={<RobotOutlined />}
                      message={<span><Text strong>AI评语：</Text>{record.aiComment}</span>}
                      type="info"
                      showIcon
                      style={{ marginBottom: 8 }}
                    />
                  )}
                  {record.teacherComment && (
                    <Alert
                      icon={<MessageOutlined />}
                      message={<span><Text strong>教师评语：</Text>{record.teacherComment}</span>}
                      type="success"
                      showIcon
                    />
                  )}
                </div>
              ),
            }}
          />
        ) : (
          <EmptyState description="暂无题目详情" />
        )}
      </Card>
    </div>
  );
}
