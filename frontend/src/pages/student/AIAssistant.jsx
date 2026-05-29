import React, { useState, useRef, useCallback, useEffect } from 'react';
import {
  Card, Select, Input, Button, Typography, Tag, Space, Spin, message, Empty,
} from 'antd';
import {
  SendOutlined, ClearOutlined, RobotOutlined, UserOutlined, StopOutlined,
} from '@ant-design/icons';
import { useAuth } from '../../hooks/useAuth';
import { useSSE } from '../../hooks/useSSE';
import aiApi from '../../api/aiApi';
import userApi from '../../api/userApi';
import PageHeader from '../../components/common/PageHeader';

const { Text, Paragraph } = Typography;
const { TextArea } = Input;

export default function AIAssistant() {
  const { user } = useAuth();
  const [courses, setCourses] = useState([]);
  const [selectedCourseId, setSelectedCourseId] = useState(undefined);
  const [messages, setMessages] = useState([]);
  const [inputText, setInputText] = useState('');
  const [streamingText, setStreamingText] = useState('');
  const [isStreaming, setIsStreaming] = useState(false);
  const [sseUrl, setSseUrl] = useState('');
  const messagesEndRef = useRef(null);
  const currentFullTextRef = useRef('');

  // SSE hook callbacks
  const onMessage = useCallback((chunk, fullText) => {
    currentFullTextRef.current = fullText;
    setStreamingText(fullText);
  }, []);

  const onComplete = useCallback((fullText) => {
    setIsStreaming(false);
    setMessages((prev) => [
      ...prev,
      { role: 'assistant', content: fullText, id: Date.now() },
    ]);
    setStreamingText('');
    currentFullTextRef.current = '';
  }, []);

  const onError = useCallback((err) => {
    setIsStreaming(false);
    message.error('AI 响应中断: ' + err.message);
    if (currentFullTextRef.current) {
      setMessages((prev) => [
        ...prev,
        { role: 'assistant', content: currentFullTextRef.current + '\n\n[响应中断]', id: Date.now() },
      ]);
    }
    setStreamingText('');
    currentFullTextRef.current = '';
  }, []);

  const sse = useSSE({
    url: sseUrl,
    params: {},
    onMessage,
    onComplete,
    onError,
    autoConnect: false,
  });

  // Auto-start SSE when URL changes
  useEffect(() => {
    if (sseUrl) {
      sse.start();
    }
  }, [sseUrl]);

  // Load enrolled courses
  useEffect(() => {
    if (!user?.userId) return;
    (async () => {
      try {
        const res = await userApi.getStudentCourses(user.userId);
        setCourses(Array.isArray(res.data) ? res.data : []);
      } catch {
        // handled
      }
    })();
  }, [user?.userId]);

  // Auto scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, streamingText]);

  const handleSend = async () => {
    const text = inputText.trim();
    if (!text) return;
    if (!selectedCourseId) {
      message.warning('请先选择课程');
      return;
    }

    // Add user message
    const userMsg = { role: 'user', content: text, id: Date.now() };
    setMessages((prev) => [...prev, userMsg]);
    setInputText('');
    setIsStreaming(true);
    currentFullTextRef.current = '';

    // Get SSE URL - strip /api/v1 since useSSE prepends it
    try {
      const fullUrl = aiApi.getAssistantStreamUrl(selectedCourseId, text);
      setSseUrl(fullUrl.replace('/api/v1', ''));
    } catch (err) {
      setIsStreaming(false);
      message.error('启动AI助手失败');
    }
  };

  const handleStop = () => {
    sse.stop();
    setIsStreaming(false);
    if (currentFullTextRef.current) {
      setMessages((prev) => [
        ...prev,
        { role: 'assistant', content: currentFullTextRef.current + '\n\n[已停止]', id: Date.now() },
      ]);
    }
    setStreamingText('');
    currentFullTextRef.current = '';
  };

  const handleClear = () => {
    setMessages([]);
    setStreamingText('');
    currentFullTextRef.current = '';
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div>
      <PageHeader
        title="AI 学习助手"
        subtitle="Ask any question about your courses"
        extra={
          <Space>
            <Select
              placeholder="选择课程"
              value={selectedCourseId}
              onChange={setSelectedCourseId}
              style={{ width: 250 }}
              allowClear
            >
              {courses.map((c) => (
                <Select.Option key={c.courseId} value={c.courseId}>
                  {c.courseName}
                </Select.Option>
              ))}
            </Select>
            {messages.length > 0 && (
              <Button icon={<ClearOutlined />} onClick={handleClear}>
                清空对话
              </Button>
            )}
          </Space>
        }
      />

      <Card style={{ display: 'flex', flexDirection: 'column', minHeight: 'calc(100vh - 260px)' }}>
        {/* Chat Messages */}
        <div style={{ flex: 1, overflow: 'auto', marginBottom: 16, padding: '0 8px' }}>
          {messages.length === 0 && !isStreaming && (
            <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: 400 }}>
              <Empty
                image={Empty.PRESENTED_IMAGE_SIMPLE}
                description={
                  <div>
                    <Text type="secondary">选择课程并向AI学习助手提问</Text>
                    <div style={{ marginTop: 8 }}>
                      <Text type="secondary" style={{ fontSize: 12 }}>
                        例如：请解释第三章的内容 / 帮我总结重点 / 这道题怎么做
                      </Text>
                    </div>
                  </div>
                }
              />
            </div>
          )}

          {messages.map((msg) => (
            <div
              key={msg.id}
              style={{
                display: 'flex',
                justifyContent: msg.role === 'user' ? 'flex-end' : 'flex-start',
                marginBottom: 16,
              }}
            >
              <div
                style={{
                  maxWidth: '75%',
                  padding: '12px 16px',
                  borderRadius: 16,
                  background: msg.role === 'user' ? '#1677ff' : '#f5f5f5',
                  color: msg.role === 'user' ? '#fff' : '#333',
                  borderBottomRightRadius: msg.role === 'user' ? 4 : 16,
                  borderBottomLeftRadius: msg.role === 'assistant' ? 4 : 16,
                }}
              >
                <div style={{ marginBottom: 4, fontSize: 12, opacity: 0.7 }}>
                  {msg.role === 'user' ? '我' : 'AI 助手'}
                </div>
                <Paragraph style={{ margin: 0, color: 'inherit', whiteSpace: 'pre-wrap' }}>
                  {msg.content}
                </Paragraph>
              </div>
            </div>
          ))}

          {/* Streaming message */}
          {isStreaming && streamingText && (
            <div style={{ display: 'flex', justifyContent: 'flex-start', marginBottom: 16 }}>
              <div
                style={{
                  maxWidth: '75%',
                  padding: '12px 16px',
                  borderRadius: 16,
                  background: '#f5f5f5',
                  borderBottomLeftRadius: 4,
                }}
              >
                <div style={{ marginBottom: 4, fontSize: 12, opacity: 0.7 }}>AI 助手</div>
                <Paragraph style={{ margin: 0, whiteSpace: 'pre-wrap' }}>
                  {streamingText}
                  <span className="typing-cursor" style={{ animation: 'blink 1s step-end infinite' }}>|</span>
                </Paragraph>
              </div>
            </div>
          )}

          {/* Typing indicator (no text yet) */}
          {isStreaming && !streamingText && (
            <div style={{ display: 'flex', justifyContent: 'flex-start', marginBottom: 16 }}>
              <div style={{ padding: '12px 16px', borderRadius: 16, background: '#f5f5f5', borderBottomLeftRadius: 4 }}>
                <Spin size="small" /> <Text type="secondary" style={{ marginLeft: 8 }}>AI 思考中...</Text>
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Input Area */}
        <div style={{ borderTop: '1px solid #f0f0f0', paddingTop: 16 }}>
          <div style={{ display: 'flex', gap: 8 }}>
            <TextArea
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="输入你的问题，按 Enter 发送，Shift+Enter 换行"
              rows={2}
              disabled={isStreaming}
              style={{ flex: 1, resize: 'none' }}
            />
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {isStreaming ? (
                <Button
                  icon={<StopOutlined />}
                  danger
                  onClick={handleStop}
                  style={{ height: '100%' }}
                >
                  停止
                </Button>
              ) : (
                <Button
                  type="primary"
                  icon={<SendOutlined />}
                  onClick={handleSend}
                  disabled={!inputText.trim() || !selectedCourseId}
                  style={{ height: '100%' }}
                >
                  发送
                </Button>
              )}
            </div>
          </div>
        </div>
      </Card>

      {/* Typing cursor animation */}
      <style>{`
        @keyframes blink {
          from, to { opacity: 1; }
          50% { opacity: 0; }
        }
      `}</style>
    </div>
  );
}
