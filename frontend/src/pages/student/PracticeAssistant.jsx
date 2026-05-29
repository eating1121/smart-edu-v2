import React, { useState, useEffect } from 'react';
import {
  Card, Select, Button, Typography, Spin, message, Empty, Divider, Tag, Space, Input,
} from 'antd';
import { RobotOutlined, ClearOutlined } from '@ant-design/icons';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import aiApi from '../../api/aiApi';
import examApi from '../../api/examApi';
import userApi from '../../api/userApi';
import PageHeader from '../../components/common/PageHeader';

const { Text, Paragraph, Title } = Typography;
const { TextArea } = Input;

export default function PracticeAssistant() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const preSelectedExamId = searchParams.get('examId');
  const preSelectedQuestionId = searchParams.get('questionId');

  const [courses, setCourses] = useState([]);
  const [selectedCourseId, setSelectedCourseId] = useState(undefined);
  const [exams, setExams] = useState([]);
  const [selectedExamId, setSelectedExamId] = useState(preSelectedExamId || undefined);
  const [questions, setQuestions] = useState([]);
  const [selectedQuestionId, setSelectedQuestionId] = useState(preSelectedQuestionId || undefined);
  const [loading, setLoading] = useState(false);
  const [analysis, setAnalysis] = useState(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [customQuestion, setCustomQuestion] = useState('');

  // Load courses
  useEffect(() => {
    if (!user?.userId) return;
    (async () => {
      try {
        const res = await userApi.getStudentCourses(user.userId);
        setCourses(Array.isArray(res.data) ? res.data : []);
      } catch { /* handled */ }
    })();
  }, [user?.userId]);

  // Load exams when course selected
  useEffect(() => {
    if (!user?.userId || !selectedCourseId) {
      setExams([]);
      return;
    }
    (async () => {
      try {
        const res = await userApi.getStudentExams(user.userId, { courseId: selectedCourseId });
        setExams(Array.isArray(res.data) ? res.data : []);
      } catch { /* handled */ }
    })();
  }, [selectedCourseId, user?.userId]);

  // Load questions when exam selected
  useEffect(() => {
    if (!selectedExamId) {
      setQuestions([]);
      return;
    }
    (async () => {
      try {
        const res = await examApi.getExamPaper(selectedExamId);
        const paper = res.data;
        if (paper?.questions) {
          setQuestions(paper.questions);
        }
      } catch { /* handled */ }
    })();
  }, [selectedExamId]);

  const handleAnalyze = async () => {
    if (!selectedQuestionId && !customQuestion.trim()) {
      message.warning('请选择题目或输入问题');
      return;
    }

    setAnalyzing(true);
    setAnalysis(null);

    try {
      const payload = {
        questionId: selectedQuestionId || undefined,
        examId: selectedExamId || undefined,
        studentId: user.userId,
        question: customQuestion.trim() || undefined,
        courseId: selectedCourseId,
      };
      const res = await aiApi.getPracticeAssistant(payload);
      setAnalysis(res.data);
    } catch (err) {
      message.error('AI分析失败: ' + (err.message || '请重试'));
    } finally {
      setAnalyzing(false);
    }
  };

  const handleClear = () => {
    setAnalysis(null);
    setCustomQuestion('');
    setSelectedQuestionId(undefined);
  };

  // Set pre-selected values after questions load
  useEffect(() => {
    if (preSelectedQuestionId && questions.length > 0) {
      const exists = questions.some((q) => (q.questionId || q.id) === preSelectedQuestionId);
      if (exists) {
        setSelectedQuestionId(preSelectedQuestionId);
      }
    }
  }, [preSelectedQuestionId, questions]);

  return (
    <div>
      <PageHeader
        title="练习助手"
        subtitle="AI-powered practice analysis"
        extra={
          analysis && (
            <Button icon={<ClearOutlined />} onClick={handleClear}>
              清空结果
            </Button>
          )
        }
      />

      <Card style={{ marginBottom: 16 }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, alignItems: 'flex-end' }}>
          <div style={{ minWidth: 200, flex: 1 }}>
            <Text type="secondary" style={{ display: 'block', marginBottom: 4 }}>选择课程</Text>
            <Select
              placeholder="请选择课程"
              value={selectedCourseId}
              onChange={(val) => { setSelectedCourseId(val); setSelectedExamId(undefined); setSelectedQuestionId(undefined); }}
              style={{ width: '100%' }}
              allowClear
            >
              {courses.map((c) => (
                <Select.Option key={c.courseId} value={c.courseId}>{c.courseName}</Select.Option>
              ))}
            </Select>
          </div>
          <div style={{ minWidth: 180, flex: 1 }}>
            <Text type="secondary" style={{ display: 'block', marginBottom: 4 }}>选择考试</Text>
            <Select
              placeholder="请选择考试"
              value={selectedExamId}
              onChange={(val) => { setSelectedExamId(val); setSelectedQuestionId(undefined); }}
              style={{ width: '100%' }}
              allowClear
              disabled={!selectedCourseId}
            >
              {exams.map((e) => (
                <Select.Option key={e.examId} value={e.examId}>{e.examName || e.title}</Select.Option>
              ))}
            </Select>
          </div>
          <div style={{ minWidth: 180, flex: 1 }}>
            <Text type="secondary" style={{ display: 'block', marginBottom: 4 }}>选择题目</Text>
            <Select
              placeholder="请选择题号"
              value={selectedQuestionId}
              onChange={setSelectedQuestionId}
              style={{ width: '100%' }}
              allowClear
              disabled={!selectedExamId || questions.length === 0}
            >
              {questions.map((q, idx) => (
                <Select.Option key={q.questionId || q.id} value={q.questionId || q.id}>
                  第{idx + 1}题 ({q.type || q.questionType || '未知'})
                </Select.Option>
              ))}
            </Select>
          </div>
          <Button
            type="primary"
            icon={<RobotOutlined />}
            onClick={handleAnalyze}
            loading={analyzing}
            disabled={!selectedCourseId || (!selectedQuestionId && !customQuestion.trim())}
          >
            AI 分析
          </Button>
        </div>

        <Divider>或输入自定义问题</Divider>

        <TextArea
          placeholder="输入你想要AI分析的题目或问题..."
          value={customQuestion}
          onChange={(e) => setCustomQuestion(e.target.value)}
          rows={2}
          style={{ marginBottom: 12 }}
        />
      </Card>

      {/* Analysis Result */}
      {analyzing && (
        <Card>
          <div style={{ textAlign: 'center', padding: '40px 0' }}>
            <Spin size="large" tip="AI 分析中..." />
          </div>
        </Card>
      )}

      {!analyzing && analysis && (
        <Card>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 16 }}>
            <RobotOutlined style={{ fontSize: 24, color: '#1677ff' }} />
            <Title level={5} style={{ margin: 0 }}>AI 分析结果</Title>
          </div>
          <Divider />
          <Paragraph style={{ whiteSpace: 'pre-wrap', fontSize: 15, lineHeight: 1.8 }}>
            {analysis.analysis || analysis.content || analysis.result || JSON.stringify(analysis, null, 2)}
          </Paragraph>

          {analysis.keyPoints?.length > 0 && (
            <>
              <Divider>关键点</Divider>
              {analysis.keyPoints.map((kp, idx) => (
                <Tag key={idx} color="blue" style={{ marginBottom: 4 }}>{kp}</Tag>
              ))}
            </>
          )}

          {analysis.recommendations?.length > 0 && (
            <>
              <Divider>学习建议</Divider>
              <ul>
                {analysis.recommendations.map((rec, idx) => (
                  <li key={idx}><Text>{rec}</Text></li>
                ))}
              </ul>
            </>
          )}
        </Card>
      )}

      {!analyzing && !analysis && (
        <Card>
          <Empty
            image={Empty.PRESENTED_IMAGE_SIMPLE}
            description={
              <Text type="secondary">
                {selectedCourseId ? '选择题目或输入问题，点击AI分析按钮' : '请先选择课程'}
              </Text>
            }
          />
        </Card>
      )}
    </div>
  );
}
