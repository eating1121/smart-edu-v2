import React, { useState, useEffect, useRef, useReducer, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Card, Button, Radio, Checkbox, Input, message, Modal, Typography,
  Progress, Tag, Space, Spin, Alert, List, Col, Row, Tooltip,
} from 'antd';
import {
  ArrowLeftOutlined, ArrowRightOutlined, SendOutlined,
  ClockCircleOutlined, WarningOutlined, CheckCircleOutlined,
  QuestionCircleOutlined,
} from '@ant-design/icons';
import { useAuth } from '../../hooks/useAuth';
import examApi from '../../api/examApi';
import Loading from '../../components/common/Loading';
import EmptyState from '../../components/common/EmptyState';
import { formatSeconds } from '../../utils/date';

const { Text, Title } = Typography;
const { TextArea } = Input;

const STORAGE_KEY_PREFIX = 'exam_progress_';

// Reducer for answer state
function answerReducer(state, action) {
  switch (action.type) {
    case 'SET_ANSWER': {
      const { questionId, answer } = action.payload;
      // For multiple choice (checkbox), answer is an array
      // For single choice and others, answer is a string
      return { ...state, [questionId]: answer };
    }
    case 'TOGGLE_CHECKBOX': {
      const { questionId, value } = action.payload;
      const current = state[questionId] || [];
      const arr = Array.isArray(current) ? current : [];
      const idx = arr.indexOf(value);
      let next;
      if (idx >= 0) {
        next = arr.filter((v) => v !== value);
      } else {
        next = [...arr, value];
      }
      return { ...state, [questionId]: next };
    }
    case 'LOAD_ANSWERS':
      return { ...state, ...action.payload };
    case 'CLEAR':
      return {};
    default:
      return state;
  }
}

export default function ExamTaking() {
  const { examId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const timerRef = useRef(null);
  const autoSaveRef = useRef(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [exam, setExam] = useState(null);
  const [paper, setPaper] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [remainingSeconds, setRemainingSeconds] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [saving, setSaving] = useState(false);
  const [isReadOnly, setIsReadOnly] = useState(false);
  const [submitModalOpen, setSubmitModalOpen] = useState(false);
  const [warningModalOpen, setWarningModalOpen] = useState(false);
  const [pageBlocked, setPageBlocked] = useState(false);

  const [answers, dispatch] = useReducer(answerReducer, {});

  const storageKey = `${STORAGE_KEY_PREFIX}${examId}_${user?.userId}`;

  // Fetch exam paper
  useEffect(() => {
    if (!examId) return;
    (async () => {
      setLoading(true);
      setError(null);
      try {
        const res = await examApi.getExamPaper(examId);
        const data = res.data;
        setExam(data);
        setPaper(data);

        let qs = data.questions || [];
        if (!Array.isArray(qs)) qs = [];
        setQuestions(qs);

        // Check if already submitted
        if (data.status === 'COMPLETED' || data.status === 'GRADED' || data.submitted) {
          setIsReadOnly(true);
          // Load submitted answers
          if (data.answers) {
            dispatch({ type: 'LOAD_ANSWERS', payload: data.answers });
          }
        } else {
          // Restore from localStorage first
          try {
            const saved = localStorage.getItem(storageKey);
            if (saved) {
              const parsed = JSON.parse(saved);
              dispatch({ type: 'LOAD_ANSWERS', payload: parsed });
            }
          } catch { /* ignore */ }
        }

        // Calculate remaining time
        if (data.endTime) {
          const remaining = getRemainingTimeSeconds(data.endTime);
          setRemainingSeconds(remaining);
        } else if (data.duration) {
          // If duration in minutes, use it
          setRemainingSeconds(data.duration * 60);
        }
      } catch (err) {
        setError(err.message || '加载试卷失败');
      } finally {
        setLoading(false);
      }
    })();
  }, [examId, user?.userId]); // eslint-disable-line react-hooks/exhaustive-deps

  // Timer countdown
  useEffect(() => {
    if (isReadOnly || remainingSeconds <= 0) return;
    timerRef.current = setInterval(() => {
      setRemainingSeconds((prev) => {
        if (prev <= 1) {
          clearInterval(timerRef.current);
          handleAutoSubmit();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isReadOnly]); // eslint-disable-line react-hooks/exhaustive-deps

  // Auto-save every 30 seconds
  useEffect(() => {
    if (isReadOnly) return;
    autoSaveRef.current = setInterval(() => {
      saveToLocalAndServer();
    }, 30000);

    return () => {
      if (autoSaveRef.current) clearInterval(autoSaveRef.current);
    };
  }, [answers, isReadOnly]); // eslint-disable-line react-hooks/exhaustive-deps

  // Save on page unload
  useEffect(() => {
    const handleBeforeUnload = (e) => {
      saveToLocalStorage();
      if (!isReadOnly && Object.keys(answers).length > 0) {
        e.preventDefault();
        e.returnValue = '您有未提交的答案，确定离开吗？';
      }
    };
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [answers, isReadOnly]);

  const getRemainingTimeSeconds = (endTime) => {
    const now = Date.now();
    const end = new Date(endTime).getTime();
    return Math.max(0, Math.floor((end - now) / 1000));
  };

  const saveToLocalStorage = () => {
    try {
      localStorage.setItem(storageKey, JSON.stringify(answers));
    } catch { /* ignore quota issues */ }
  };

  const saveToLocalAndServer = async () => {
    saveToLocalStorage();
    setSaving(true);
    try {
      await examApi.saveExamProgress(examId, answers);
    } catch {
      // localStorage already saved, network failure handled
    } finally {
      setSaving(false);
    }
  };

  const handleAutoSubmit = async () => {
    message.warning('考试时间到，自动提交！');
    setSubmitting(true);
    try {
      await examApi.submitExam(examId, answers);
      localStorage.removeItem(storageKey);
      message.success('提交成功');
      navigate(`/student/exams/${examId}`, { replace: true });
    } catch {
      setSubmitting(false);
    }
  };

  const handleSubmit = async () => {
    // Check unanswered questions
    const unanswered = questions.filter((q) => {
      const qId = q.questionId || q.id;
      const ans = answers[qId];
      return ans === undefined || ans === null || ans === '' || (Array.isArray(ans) && ans.length === 0);
    });

    if (unanswered.length > 0) {
      setWarningModalOpen(true);
      return;
    }
    setSubmitModalOpen(true);
  };

  const confirmSubmit = async () => {
    setSubmitModalOpen(false);
    setSubmitting(true);
    try {
      await examApi.submitExam(examId, answers);
      localStorage.removeItem(storageKey);
      message.success('提交成功');
      navigate(`/student/exams/${examId}`, { replace: true });
    } catch (err) {
      message.error('提交失败: ' + (err.message || '请重试'));
    } finally {
      setSubmitting(false);
    }
  };

  const handleAnswerChange = (questionId, value) => {
    if (isReadOnly) return;
    dispatch({ type: 'SET_ANSWER', payload: { questionId, answer: value } });
  };

  const handleCheckboxToggle = (questionId, value) => {
    if (isReadOnly) return;
    dispatch({ type: 'TOGGLE_CHECKBOX', payload: { questionId, value } });
  };

  const navigateToQuestion = (idx) => {
    setCurrentIndex(idx);
  };

  if (loading) return <Loading />;
  if (error) return <EmptyState description={error} actionText="返回考试中心" onAction={() => navigate('/student/exams')} />;
  if (!exam) return <EmptyState description="考试不存在" actionText="返回考试中心" onAction={() => navigate('/student/exams')} />;

  const currentQuestion = questions[currentIndex];
  const totalQuestions = questions.length;
  const answeredCount = questions.filter((q) => {
    const qId = q.questionId || q.id;
    const ans = answers[qId];
    return ans !== undefined && ans !== null && ans !== '' && (!Array.isArray(ans) || ans.length > 0);
  }).length;

  const timerWarning = remainingSeconds > 0 && remainingSeconds < 300; // < 5 minutes
  const timerDanger = remainingSeconds > 0 && remainingSeconds < 60; // < 1 minute

  // Render question based on type
  const renderQuestion = (q, idx) => {
    const qId = q.questionId || q.id;
    const type = q.type || q.questionType || 'CHOICE';
    const answer = answers[qId];

    return (
      <div key={qId} style={{ marginBottom: 24 }}>
        <div style={{ marginBottom: 12 }}>
          <Space>
            <Tag color="blue">第{idx + 1}题</Tag>
            <Tag>{type === 'CHOICE' ? '选择题' : type === 'JUDGE' ? '判断题' : type === 'FILL_BLANK' ? '填空题' : '解答题'}</Tag>
            {q.score && <Text type="secondary">{q.score}分</Text>}
          </Space>
        </div>
        <div style={{ marginBottom: 16, fontSize: 15, lineHeight: 1.7, whiteSpace: 'pre-wrap' }}>
          {q.content || q.questionText || q.stem}
        </div>

        {type === 'CHOICE' && q.options && (
          <Radio.Group
            value={answer}
            onChange={(e) => handleAnswerChange(qId, e.target.value)}
            disabled={isReadOnly}
          >
            <Space direction="vertical" style={{ width: '100%' }}>
              {q.options.map((opt, oi) => {
                const optValue = typeof opt === 'string' ? opt : (opt.value || opt.key || opt.label);
                const optLabel = typeof opt === 'string' ? opt : (opt.label || opt.value || opt.key);
                const prefix = String.fromCharCode(65 + oi); // A, B, C, D
                return (
                  <Radio key={oi} value={optValue} style={{ marginBottom: 4, padding: '8px 12px', borderRadius: 8, border: '1px solid #e8e8e8', width: '100%' }}>
                    {prefix}. {optLabel}
                  </Radio>
                );
              })}
            </Space>
          </Radio.Group>
        )}

        {type === 'JUDGE' && (
          <Radio.Group
            value={answer}
            onChange={(e) => handleAnswerChange(qId, e.target.value)}
            disabled={isReadOnly}
          >
            <Space>
              <Radio value="true" style={{ padding: '8px 24px', border: '1px solid #e8e8e8', borderRadius: 8 }}>正确</Radio>
              <Radio value="false" style={{ padding: '8px 24px', border: '1px solid #e8e8e8', borderRadius: 8 }}>错误</Radio>
            </Space>
          </Radio.Group>
        )}

        {type === 'MULTIPLE_CHOICE' && q.options && (
          <Checkbox.Group
            value={Array.isArray(answer) ? answer : []}
            disabled={isReadOnly}
          >
            <Space direction="vertical" style={{ width: '100%' }}>
              {q.options.map((opt, oi) => {
                const optValue = typeof opt === 'string' ? opt : (opt.value || opt.key || opt.label);
                const optLabel = typeof opt === 'string' ? opt : (opt.label || opt.value || opt.key);
                const prefix = String.fromCharCode(65 + oi);
                return (
                  <Checkbox
                    key={oi}
                    value={optValue}
                    onChange={() => handleCheckboxToggle(qId, optValue)}
                    style={{ marginBottom: 4, padding: '8px 12px', borderRadius: 8, border: '1px solid #e8e8e8', width: '100%' }}
                  >
                    {prefix}. {optLabel}
                  </Checkbox>
                );
              })}
            </Space>
          </Checkbox.Group>
        )}

        {type === 'FILL_BLANK' && (
          <Input
            value={answer || ''}
            onChange={(e) => handleAnswerChange(qId, e.target.value)}
            disabled={isReadOnly}
            placeholder="请输入答案..."
            style={{ maxWidth: 400 }}
          />
        )}

        {(type === 'ESSAY' || type === 'SUBJECTIVE') && (
          <TextArea
            value={answer || ''}
            onChange={(e) => handleAnswerChange(qId, e.target.value)}
            disabled={isReadOnly}
            rows={6}
            placeholder="请输入你的解答..."
          />
        )}

        {/* Show correct answer in read-only mode */}
        {isReadOnly && q.correctAnswer && (
          <Alert
            style={{ marginTop: 12 }}
            type={answer === q.correctAnswer ? 'success' : 'error'}
            message={
              <Space>
                <span>正确答案: <Text strong>{q.correctAnswer}</Text></span>
                {answer !== undefined && (
                  <span>你的答案: <Text strong>{answer || '(未作答)'}</Text></span>
                )}
              </Space>
            }
          />
        )}

        {isReadOnly && q.score !== undefined && q.gotScore !== undefined && (
          <div style={{ marginTop: 8 }}>
            <Text type="secondary">得分: {q.gotScore}/{q.score}</Text>
          </div>
        )}
      </div>
    );
  };

  return (
    <div>
      {/* Top Timer Bar */}
      <div style={{
        position: 'sticky',
        top: 0,
        zIndex: 100,
        background: timerDanger ? '#fff2f0' : timerWarning ? '#fffbe6' : '#f6ffed',
        padding: '12px 24px',
        borderBottom: `2px solid ${timerDanger ? '#ff4d4f' : timerWarning ? '#faad14' : '#52c41a'}`,
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 16,
        borderRadius: 8,
      }}>
        <Space>
          <Title level={5} style={{ margin: 0 }}>{exam.examName || '考试'}</Title>
          {isReadOnly && <Tag color="purple">已提交</Tag>}
          {saving && <Text type="secondary" style={{ fontSize: 12 }}>自动保存中...</Text>}
        </Space>
        <Space>
          {!isReadOnly && (
            <Text style={{
              fontSize: 20,
              fontWeight: 'bold',
              fontFamily: 'monospace',
              color: timerDanger ? '#ff4d4f' : timerWarning ? '#faad14' : '#52c41a',
            }}>
              <ClockCircleOutlined style={{ marginRight: 8 }} />
              {formatSeconds(remainingSeconds)}
            </Text>
          )}
          <Text type="secondary" style={{ fontSize: 13 }}>
            已答 {answeredCount}/{totalQuestions} 题
          </Text>
        </Space>
      </div>

      <Row gutter={16}>
        {/* Question Navigation */}
        <Col xs={24} md={6}>
          <Card title="题目导航" size="small" style={{ position: 'sticky', top: 80 }}>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
              {questions.map((q, idx) => {
                const qId = q.questionId || q.id;
                const answered = answers[qId] !== undefined && answers[qId] !== null && answers[qId] !== '' && (!Array.isArray(answers[qId]) || answers[qId].length > 0);
                return (
                  <Tooltip key={qId} title={`第${idx + 1}题`}>
                    <Button
                      size="small"
                      type={currentIndex === idx ? 'primary' : answered ? 'default' : 'dashed'}
                      style={{
                        width: 36,
                        height: 36,
                        background: currentIndex === idx ? undefined : answered ? '#f6ffed' : undefined,
                        borderColor: answered ? '#52c41a' : undefined,
                      }}
                      onClick={() => navigateToQuestion(idx)}
                    >
                      {idx + 1}
                    </Button>
                  </Tooltip>
                );
              })}
            </div>
            <Progress
              percent={Math.round((answeredCount / totalQuestions) * 100)}
              size="small"
              style={{ marginTop: 12 }}
              format={() => `${answeredCount}/${totalQuestions}`}
            />
          </Card>

          {/* Submit button */}
          {!isReadOnly && (
            <Card size="small" style={{ marginTop: 12 }}>
              <Button
                type="primary"
                block
                icon={<SendOutlined />}
                onClick={handleSubmit}
                loading={submitting}
                size="large"
              >
                提交答卷
              </Button>
            </Card>
          )}

          {isReadOnly && (
            <Card size="small" style={{ marginTop: 12 }}>
              <Button block onClick={() => navigate(`/student/grades/${examId}`)}>
                查看成绩详情
              </Button>
            </Card>
          )}
        </Col>

        {/* Question Content */}
        <Col xs={24} md={18}>
          <Card>
            {currentQuestion ? (
              renderQuestion(currentQuestion, currentIndex)
            ) : (
              <EmptyState description="暂无题目" />
            )}

            {/* Navigation Buttons */}
            {!isReadOnly && (
              <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 24, paddingTop: 16, borderTop: '1px solid #f0f0f0' }}>
                <Button
                  disabled={currentIndex === 0}
                  icon={<ArrowLeftOutlined />}
                  onClick={() => setCurrentIndex((p) => Math.max(0, p - 1))}
                >
                  上一题
                </Button>
                <Button
                  disabled={currentIndex >= totalQuestions - 1}
                  icon={<ArrowRightOutlined />}
                  type="primary"
                  onClick={() => setCurrentIndex((p) => Math.min(totalQuestions - 1, p + 1))}
                >
                  下一题
                </Button>
              </div>
            )}
          </Card>
        </Col>
      </Row>

      {/* Submit Confirmation Modal */}
      <Modal
        title="确认提交"
        open={submitModalOpen}
        onOk={confirmSubmit}
        onCancel={() => setSubmitModalOpen(false)}
        okText="确认提交"
        cancelText="继续答题"
        okButtonProps={{ danger: true }}
      >
        <Space direction="vertical">
          <Text>您确定要提交答卷吗？</Text>
          <Text>已作答: <Text strong>{answeredCount}</Text> / {totalQuestions} 题</Text>
          <Text>未作答: <Text strong>{totalQuestions - answeredCount}</Text> 题</Text>
          {remainingSeconds > 0 && (
            <Text>剩余时间: <Text strong>{formatSeconds(remainingSeconds)}</Text></Text>
          )}
          <Text type="warning">提交后无法修改答案！</Text>
        </Space>
      </Modal>

      {/* Unanswered Warning Modal */}
      <Modal
        title="提示"
        open={warningModalOpen}
        onOk={() => { setWarningModalOpen(false); setSubmitModalOpen(true); }}
        onCancel={() => setWarningModalOpen(false)}
        okText="仍要提交"
        cancelText="继续答题"
      >
        <Space direction="vertical">
          <WarningOutlined style={{ fontSize: 24, color: '#faad14' }} />
          <Text>还有 <Text strong style={{ color: '#ff4d4f' }}>{totalQuestions - answeredCount}</Text> 道题未作答，确定提交吗？</Text>
        </Space>
      </Modal>
    </div>
  );
}
