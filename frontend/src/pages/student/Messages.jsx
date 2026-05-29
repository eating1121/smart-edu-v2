import React, { useState, useEffect, useCallback } from 'react';
import {
  Card, Row, Col, List, Badge, Typography, Tag, Button, Space,
  Empty, Spin, Tabs, message, Divider,
} from 'antd';
import {
  BellOutlined, NotificationOutlined, CheckOutlined,
  MessageOutlined, FileTextOutlined, ClockCircleOutlined,
} from '@ant-design/icons';
import { useAuth } from '../../hooks/useAuth';
import announcementApi from '../../api/announcementApi';
import Loading from '../../components/common/Loading';
import PageHeader from '../../components/common/PageHeader';
import { formatDate, fromNow } from '../../utils/date';

const { Text, Title, Paragraph } = Typography;

const CATEGORY_CONFIG = {
  ANNOUNCEMENT: { label: '系统公告', icon: <BellOutlined />, color: 'blue' },
  EXAM_REMINDER: { label: '考试提醒', icon: <ClockCircleOutlined />, color: 'orange' },
  FEEDBACK: { label: '批改反馈', icon: <FileTextOutlined />, color: 'green' },
  CHAT: { label: '消息', icon: <MessageOutlined />, color: 'purple' },
};

export default function Messages() {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [messages, setMessages] = useState([]);
  const [selectedMessage, setSelectedMessage] = useState(null);
  const [activeCategory, setActiveCategory] = useState('all');
  const [marking, setMarking] = useState(null);

  const fetchMessages = useCallback(async () => {
    if (!user?.userId) return;
    setLoading(true);
    try {
      const params = { visibleOnly: 'true' };
      if (activeCategory !== 'all') params.category = activeCategory;
      const res = await announcementApi.getMyAnnouncements(params);
      const data = Array.isArray(res.data) ? res.data : [];
      const sorted = [...data].sort(
        (a, b) => new Date(b.publishedAt || b.createdAt) - new Date(a.publishedAt || a.createdAt),
      );
      setMessages(sorted);

      // Auto-select first message if none selected
      if (data.length > 0 && !selectedMessage) {
        setSelectedMessage(data[0]);
      } else if (data.length === 0) {
        setSelectedMessage(null);
      }
    } catch {
      // handled by interceptor
    } finally {
      setLoading(false);
    }
  }, [user?.userId, activeCategory]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    fetchMessages();
  }, [fetchMessages]);

  const handleMarkAsRead = async (msg) => {
    const id = msg.announcementId || msg.id;
    setMarking(id);
    try {
      await announcementApi.markAsRead(id);
      // Update local state
      setMessages((prev) =>
        prev.map((m) => {
          if ((m.announcementId || m.id) === id) {
            return { ...m, read: true, isRead: true };
          }
          return m;
        })
      );
      if (selectedMessage && (selectedMessage.announcementId || selectedMessage.id) === id) {
        setSelectedMessage((prev) => ({ ...prev, read: true, isRead: true }));
      }
      message.success('已标记为已读');
    } catch {
      // handled
    } finally {
      setMarking(null);
    }
  };

  const handleSelectMessage = (msg) => {
    setSelectedMessage(msg);
    // Auto-mark as read when viewing
    if (!msg.read && !msg.isRead) {
      handleMarkAsRead(msg);
    }
  };

  const getCategoryConfig = (category) => {
    return CATEGORY_CONFIG[category] || { label: category || '其他', icon: <BellOutlined />, color: 'default' };
  };

  const unreadCount = messages.filter((m) => !m.read && !m.isRead).length;

  const categoryItems = [
    { key: 'all', label: <span><Badge count={unreadCount} size="small">全部</Badge></span> },
    ...Object.entries(CATEGORY_CONFIG).map(([key, cfg]) => ({
      key,
      label: (
        <span>
          {cfg.icon}
          <span style={{ marginLeft: 4 }}>{cfg.label}</span>
        </span>
      ),
    })),
  ];

  return (
    <div>
      <PageHeader
        title="消息中心"
        subtitle={`${unreadCount > 0 ? `${unreadCount} 条未读` : '全部已读'}`}
      />

      <Card>
        <Row gutter={16} style={{ minHeight: 'calc(100vh - 300px)' }}>
          {/* Left: Message List */}
          <Col xs={24} md={10} lg={8}>
            <div style={{ marginBottom: 12 }}>
              <Tabs
                activeKey={activeCategory}
                onChange={setActiveCategory}
                items={categoryItems}
                size="small"
              />
            </div>

            {loading ? (
              <div style={{ display: 'flex', justifyContent: 'center', padding: 40 }}>
                <Spin />
              </div>
            ) : messages.length === 0 ? (
              <Empty description="暂无消息" />
            ) : (
              <List
                dataSource={messages}
                renderItem={(item) => {
                  const isUnread = !item.read && !item.isRead;
                  const cfg = getCategoryConfig(item.category);
                  const isSelected = (selectedMessage?.announcementId || selectedMessage?.id) === (item.announcementId || item.id);
                  return (
                    <List.Item
                      onClick={() => handleSelectMessage(item)}
                      style={{
                        cursor: 'pointer',
                        padding: '12px 16px',
                        background: isSelected ? '#e6f4ff' : isUnread ? '#fafafa' : 'transparent',
                        borderRadius: 8,
                        marginBottom: 4,
                        borderLeft: isUnread ? '3px solid #1677ff' : '3px solid transparent',
                        transition: 'all 0.2s',
                      }}
                      extra={
                        isUnread && (
                          <Badge dot>
                            <span style={{ width: 8 }} />
                          </Badge>
                        )
                      }
                    >
                      <List.Item.Meta
                        avatar={
                          <div style={{
                            width: 36, height: 36, borderRadius: 8,
                            background: `${cfg.color}15`,
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                            fontSize: 16, color: cfg.color,
                          }}>
                            {cfg.icon}
                          </div>
                        }
                        title={
                          <Space>
                            <Text strong={isUnread} style={{ fontSize: 13 }} ellipsis>
                              {item.title}
                            </Text>
                            <Tag color={cfg.color} style={{ fontSize: 10, lineHeight: '16px', padding: '0 4px' }}>
                              {cfg.label}
                            </Tag>
                          </Space>
                        }
                        description={
                          <Text type="secondary" style={{ fontSize: 12 }}>
                            {fromNow(item.createdAt)}
                          </Text>
                        }
                      />
                    </List.Item>
                  );
                }}
              />
            )}
          </Col>

          {/* Right: Message Detail */}
          <Col xs={24} md={14} lg={16}>
            {selectedMessage ? (
              <Card
                style={{ height: '100%', minHeight: 400 }}
                bodyStyle={{ padding: 24 }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 16 }}>
                  <div>
                    <Title level={5} style={{ margin: 0 }}>{selectedMessage.title}</Title>
                    <Space style={{ marginTop: 8 }}>
                      <Tag color={getCategoryConfig(selectedMessage.category).color}>
                        {getCategoryConfig(selectedMessage.category).label}
                      </Tag>
                      <Text type="secondary" style={{ fontSize: 12 }}>
                        {formatDate(selectedMessage.createdAt)}
                      </Text>
                      {selectedMessage.courseName && (
                        <Text type="secondary" style={{ fontSize: 12 }}>
                          课程: {selectedMessage.courseName}
                        </Text>
                      )}
                    </Space>
                  </div>
                  {(!selectedMessage.read && !selectedMessage.isRead) && (
                    <Button
                      size="small"
                      icon={<CheckOutlined />}
                      loading={marking === (selectedMessage.announcementId || selectedMessage.id)}
                      onClick={() => handleMarkAsRead(selectedMessage)}
                    >
                      标为已读
                    </Button>
                  )}
                </div>

                <Divider />

                <Paragraph
                  style={{
                    whiteSpace: 'pre-wrap',
                    fontSize: 15,
                    lineHeight: 1.8,
                    color: '#333',
                  }}
                >
                  {selectedMessage.content || selectedMessage.body || '暂无内容'}
                </Paragraph>

                {selectedMessage.attachmentUrl && (
                  <div style={{ marginTop: 16, padding: 12, background: '#fafafa', borderRadius: 8 }}>
                    <Space>
                      <FileTextOutlined />
                      <a href={selectedMessage.attachmentUrl} target="_blank" rel="noopener noreferrer">
                        查看附件
                      </a>
                    </Space>
                  </div>
                )}
              </Card>
            ) : (
              <div style={{
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
                height: 400,
                background: '#fafafa',
                borderRadius: 8,
              }}>
                <Empty description="请选择一条消息查看" />
              </div>
            )}
          </Col>
        </Row>
      </Card>
    </div>
  );
}
