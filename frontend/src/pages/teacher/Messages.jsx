import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  Card, Input, Button, List, Avatar, Space, Typography, Badge,
  Spin, message, Empty, Tooltip, Row, Col, Select,
} from 'antd';
import {
  SendOutlined, UserOutlined, MessageOutlined,
  ReloadOutlined, TeamOutlined,
} from '@ant-design/icons';
import PageHeader from '../../components/common/PageHeader';
import EmptyState from '../../components/common/EmptyState';
import courseApi from '../../api/courseApi';
import messageApi from '../../api/messageApi';
import { formatDate, fromNow, formatDateShort } from '../../utils/date';

const { Text, Title } = Typography;
const { TextArea } = Input;
const { Option } = Select;

export default function TeacherMessages() {
  const [courses, setCourses] = useState([]);
  const [selectedCourse, setSelectedCourse] = useState(null);
  const [conversations, setConversations] = useState([]);
  const [activeConversation, setActiveConversation] = useState(null);
  const [messages, setMessages] = useState([]);
  const [loadingConversations, setLoadingConversations] = useState(false);
  const [loadingMessages, setLoadingMessages] = useState(false);
  const [sending, setSending] = useState(false);
  const [inputValue, setInputValue] = useState('');
  const messagesEndRef = useRef(null);

  const fetchCourses = useCallback(async () => {
    try {
      const res = await courseApi.getMyCourses({ page: 1, size: 100 });
      const data = res?.data?.content || res?.data || res || [];
      const list = Array.isArray(data) ? data : [];
      setCourses(list);
      if (list.length > 0 && !selectedCourse) {
        setSelectedCourse(list[0].id);
      }
    } catch {
      // silently fail
    }
  }, [selectedCourse]);

  // Simulate fetching conversations (students from the course)
  const fetchConversations = useCallback(async () => {
    if (!selectedCourse) return;
    setLoadingConversations(true);
    try {
      const res = await courseApi.getCourse(selectedCourse);
      const courseData = res?.data || res;
      const students = courseData?.students || [];

      // Transform to conversation format
      const convs = (Array.isArray(students) ? students : []).map((s) => ({
        id: s.id || s.userId,
        name: s.name || s.userName || s.realName || s.nickname || '未知学生',
        avatar: s.avatar,
        lastMessage: s.lastMessage || '',
        lastMessageTime: s.lastMessageTime || s.updatedAt,
        unread: s.unreadCount || 0,
      }));

      // If there are no actual student objects, create sample entries from course info
      if (convs.length === 0 && courseData.studentCount) {
        // Placeholder - we'd need a real students endpoint
      }

      setConversations(convs);
      // Auto-select first conversation if none selected
      if (convs.length > 0 && !activeConversation) {
        setActiveConversation(convs[0]);
      }
    } catch (err) {
      // If endpoint doesn't support students list, show empty
      setConversations([]);
    } finally {
      setLoadingConversations(false);
    }
  }, [selectedCourse, activeConversation]);

  const fetchMessages = useCallback(async () => {
    if (!activeConversation) return;
    setLoadingMessages(true);
    try {
      // Try to fetch messages from a conversation endpoint
      // For now, simulate with a fallback
      const res = await courseApi.getCourse(selectedCourse);
      const data = res?.data || res;
      const msgs = data?.messages?.[activeConversation.id] || [];

      if (msgs.length > 0) {
        setMessages(msgs);
      } else {
        // Fallback: empty messages with a welcome
        setMessages([
          {
            id: 'welcome',
            content: `已连接到 ${activeConversation.name}`,
            sender: 'system',
            createdAt: new Date().toISOString(),
          },
        ]);
      }
    } catch {
      setMessages([
        {
          id: 'welcome',
          content: `开始与 ${activeConversation.name} 的对话`,
          sender: 'system',
          createdAt: new Date().toISOString(),
        },
      ]);
    } finally {
      setLoadingMessages(false);
    }
  }, [activeConversation, selectedCourse]);

  useEffect(() => {
    fetchCourses();
  }, [fetchCourses]);

  useEffect(() => {
    if (selectedCourse) {
      fetchConversations();
    }
  }, [selectedCourse, fetchConversations]);

  useEffect(() => {
    if (activeConversation) {
      fetchMessages();
    }
  }, [activeConversation, fetchMessages]);

  useEffect(() => {
    // Scroll to bottom on new messages
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = async () => {
    if (!inputValue.trim()) return;
    if (!activeConversation) {
      message.warning('请先选择对话');
      return;
    }

    setSending(true);
    try {
      await messageApi.sendMessage({
        courseId: selectedCourse,
        receiverId: activeConversation.id,
        content: inputValue.trim(),
      });
      setInputValue('');
      fetchMessages();
    } catch (err) {
      message.error(err.message || '发送失败');
    } finally {
      setSending(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleSelectConversation = (conv) => {
    setActiveConversation(conv);
    // Mark as read
    setConversations((prev) =>
      prev.map((c) => (c.id === conv.id ? { ...c, unread: 0 } : c))
    );
  };

  return (
    <div>
      <PageHeader
        title="学生沟通"
        subtitle="与学生一对一交流"
        extra={
          <Select
            placeholder="选择课程"
            style={{ width: 220 }}
            value={selectedCourse}
            onChange={(val) => {
              setSelectedCourse(val);
              setActiveConversation(null);
              setMessages([]);
            }}
          >
            {courses.map((c) => (
              <Option key={c.id} value={c.id}>{c.name}</Option>
            ))}
          </Select>
        }
      />

      <Row gutter={16} style={{ height: 'calc(100vh - 280px)' }}>
        {/* Left Panel - Conversation List */}
        <Col xs={24} md={8} lg={6}>
          <Card
            title={<Space><TeamOutlined />学生列表</Space>}
            bodyStyle={{ padding: 0 }}
            style={{ height: '100%' }}
          >
            {!selectedCourse ? (
              <div style={{ padding: 40 }}>
                <Empty description="请先选择课程" />
              </div>
            ) : (
              <div style={{ overflow: 'auto', height: 'calc(100% - 57px)' }}>
                <List
                  loading={loadingConversations}
                  dataSource={conversations}
                  locale={{ emptyText: '暂无学生数据' }}
                  renderItem={(item) => (
                    <List.Item
                      onClick={() => handleSelectConversation(item)}
                      style={{
                        cursor: 'pointer',
                        padding: '12px 16px',
                        backgroundColor:
                          activeConversation?.id === item.id ? '#e6f4ff' : 'transparent',
                        borderLeft:
                          activeConversation?.id === item.id
                            ? '3px solid #1677ff'
                            : '3px solid transparent',
                        transition: 'all 0.2s',
                      }}
                    >
                      <List.Item.Meta
                        avatar={
                          <Badge count={item.unread} size="small">
                            <Avatar icon={<UserOutlined />} src={item.avatar} />
                          </Badge>
                        }
                        title={
                          <Space>
                            <Text strong={item.unread > 0}>{item.name}</Text>
                          </Space>
                        }
                        description={
                          <Space style={{ width: '100%', justifyContent: 'space-between' }}>
                            <Text
                              type="secondary"
                              ellipsis
                              style={{ maxWidth: 120, fontSize: 12 }}
                            >
                              {item.lastMessage || '暂无消息'}
                            </Text>
                            {item.lastMessageTime && (
                              <Text type="secondary" style={{ fontSize: 11, flexShrink: 0 }}>
                                {formatDateShort(item.lastMessageTime)}
                              </Text>
                            )}
                          </Space>
                        }
                      />
                    </List.Item>
                  )}
                />
              </div>
            )}
          </Card>
        </Col>

        {/* Right Panel - Chat Area */}
        <Col xs={24} md={16} lg={18}>
          <Card
            title={
              activeConversation ? (
                <Space>
                  <Avatar icon={<UserOutlined />} src={activeConversation.avatar} size="small" />
                  <Text strong>{activeConversation.name}</Text>
                </Space>
              ) : (
                <Space>
                  <MessageOutlined />
                  <Text type="secondary">选择学生开始对话</Text>
                </Space>
              )
            }
            bodyStyle={{
              padding: 0,
              display: 'flex',
              flexDirection: 'column',
              height: '100%',
            }}
            style={{ height: '100%' }}
          >
            {!activeConversation ? (
              <div style={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Empty
                  description="请从左侧列表选择一个学生"
                  image={Empty.PRESENTED_IMAGE_SIMPLE}
                />
              </div>
            ) : (
              <>
                {/* Messages Area */}
                <div
                  style={{
                    flex: 1,
                    overflow: 'auto',
                    padding: '16px 24px',
                    background: '#f5f5f5',
                  }}
                >
                  <Spin spinning={loadingMessages}>
                    {messages.length === 0 ? (
                      <div style={{ textAlign: 'center', padding: 40 }}>
                        <Empty description="暂无消息，发送第一条消息吧" />
                      </div>
                    ) : (
                      messages.map((msg) => {
                        const isTeacher = msg.sender === 'teacher' || msg.sender === 'me';
                        const isSystem = msg.sender === 'system';

                        if (isSystem) {
                          return (
                            <div
                              key={msg.id}
                              style={{ textAlign: 'center', margin: '12px 0' }}
                            >
                              <Text type="secondary" style={{ fontSize: 12 }}>
                                {msg.content}
                              </Text>
                            </div>
                          );
                        }

                        return (
                          <div
                            key={msg.id}
                            style={{
                              display: 'flex',
                              flexDirection: isTeacher ? 'row-reverse' : 'row',
                              marginBottom: 16,
                              gap: 8,
                            }}
                          >
                            <Avatar
                              icon={<UserOutlined />}
                              style={{
                                backgroundColor: isTeacher ? '#1677ff' : '#52c41a',
                                flexShrink: 0,
                              }}
                              size={32}
                            />
                            <div style={{ maxWidth: '70%' }}>
                              <div
                                style={{
                                  backgroundColor: isTeacher ? '#1677ff' : '#fff',
                                  color: isTeacher ? '#fff' : '#1a1a1a',
                                  padding: '8px 14px',
                                  borderRadius: isTeacher
                                    ? '12px 12px 2px 12px'
                                    : '12px 12px 12px 2px',
                                  boxShadow: '0 1px 2px rgba(0,0,0,0.06)',
                                  wordBreak: 'break-word',
                                  lineHeight: 1.6,
                                  fontSize: 14,
                                }}
                              >
                                {msg.content}
                              </div>
                              <div
                                style={{
                                  textAlign: isTeacher ? 'right' : 'left',
                                  marginTop: 4,
                                }}
                              >
                                <Text type="secondary" style={{ fontSize: 11 }}>
                                  {formatDateShort(msg.createdAt)}
                                </Text>
                              </div>
                            </div>
                          </div>
                        );
                      })
                    )}
                    <div ref={messagesEndRef} />
                  </Spin>
                </div>

                {/* Input Area */}
                <div
                  style={{
                    borderTop: '1px solid #f0f0f0',
                    padding: '12px 16px',
                    backgroundColor: '#fff',
                  }}
                >
                  <Space.Compact style={{ width: '100%' }}>
                    <TextArea
                      value={inputValue}
                      onChange={(e) => setInputValue(e.target.value)}
                      onKeyDown={handleKeyDown}
                      placeholder="输入消息内容，Enter 发送，Shift+Enter 换行"
                      rows={2}
                      style={{ resize: 'none' }}
                      maxLength={2000}
                    />
                    <Button
                      type="primary"
                      icon={<SendOutlined />}
                      onClick={handleSend}
                      loading={sending}
                      disabled={!inputValue.trim()}
                      style={{ height: 'auto' }}
                    >
                      发送
                    </Button>
                  </Space.Compact>
                </div>
              </>
            )}
          </Card>
        </Col>
      </Row>
    </div>
  );
}
