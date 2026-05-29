import React, { useState, useEffect } from 'react';
import { Card, Table, Tag, List, Typography, Row, Col, Space, Spin } from 'antd';
import {
  TeamOutlined,
  FileTextOutlined,
  CheckCircleOutlined,
  BookOutlined,
  BellOutlined,
  UnorderedListOutlined,
} from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import PageHeader from '../../components/common/PageHeader';
import StatCard from '../../components/common/StatCard';
import Loading from '../../components/common/Loading';
import EmptyState from '../../components/common/EmptyState';
import { GroupedBarChart } from '../../components/charts/BarChart';
import courseApi from '../../api/courseApi';
import { formatDate, fromNow } from '../../utils/date';

const { Text, Title } = Typography;

export default function TeacherDashboard() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [dashboardData, setDashboardData] = useState(null);

  useEffect(() => {
    fetchDashboard();
  }, []);

  async function fetchDashboard() {
    setLoading(true);
    setError(null);
    try {
      const res = await courseApi.getTeacherDashboard();
      setDashboardData(res?.data || res);
    } catch (err) {
      setError(err.message || '获取仪表盘数据失败');
    } finally {
      setLoading(false);
    }
  }

  if (loading) return <Loading tip="加载仪表盘..." />;

  if (error) {
    return (
      <EmptyState
        description={error}
        actionText="重试"
        onAction={fetchDashboard}
      />
    );
  }

  const stats = dashboardData?.stats || {};
  const courses = dashboardData?.recentCourses || [];
  const knowledgeMastery = dashboardData?.knowledgeMastery || [];
  const announcements = dashboardData?.recentAnnouncements || [];
  const todos = dashboardData?.pendingTodos || [];

  const statCards = [
    {
      title: '活跃学生',
      value: stats.activeStudents ?? 0,
      icon: <TeamOutlined />,
      color: '#1677ff',
      trend: stats.studentTrend,
      trendValue: '较上周',
    },
    {
      title: '平均成绩',
      value: stats.avgScore ?? 0,
      suffix: '分',
      icon: <CheckCircleOutlined />,
      color: '#52c41a',
      trend: stats.scoreTrend,
      trendValue: '较上月',
    },
    {
      title: '待批改',
      value: stats.pendingGrading ?? 0,
      icon: <FileTextOutlined />,
      color: '#faad14',
      trend: stats.pendingTrend,
      trendValue: '待处理',
    },
    {
      title: '课程数量',
      value: stats.courseCount ?? 0,
      icon: <BookOutlined />,
      color: '#722ed1',
    },
  ];

  const courseColumns = [
    {
      title: '课程名称',
      dataIndex: 'name',
      key: 'name',
      render: (text, record) => (
        <a onClick={() => navigate(`/teacher/courses/${record.id}`)}>{text}</a>
      ),
    },
    {
      title: '学生数',
      dataIndex: 'studentCount',
      key: 'studentCount',
      width: 90,
    },
    {
      title: '进度',
      dataIndex: 'progress',
      key: 'progress',
      width: 100,
      render: (val) => (
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <div style={{
            flex: 1, height: 6, background: '#f0f0f0', borderRadius: 3, overflow: 'hidden',
          }}>
            <div style={{
              width: `${val || 0}%`, height: '100%', background: '#1677ff', borderRadius: 3,
            }} />
          </div>
          <Text type="secondary" style={{ fontSize: 12 }}>{val || 0}%</Text>
        </div>
      ),
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      width: 80,
      render: (val) => (
        <Tag color={val === 'ACTIVE' ? 'green' : val === 'PENDING' ? 'orange' : 'default'}>
          {val === 'ACTIVE' ? '进行中' : val === 'PENDING' ? '待开始' : '已结束'}
        </Tag>
      ),
    },
    {
      title: '更新时间',
      dataIndex: 'updatedAt',
      key: 'updatedAt',
      width: 160,
      render: (val) => <Text type="secondary">{formatDate(val)}</Text>,
    },
  ];

  const masterySeries = [
    {
      name: '掌握度',
      data: knowledgeMastery.map((k) => k.mastered ?? 0),
      itemStyle: { color: '#52c41a', borderRadius: [4, 4, 0, 0] },
    },
    {
      name: '待强化',
      data: knowledgeMastery.map((k) => k.needsReinforce ?? 0),
      itemStyle: { color: '#faad14', borderRadius: [4, 4, 0, 0] },
    },
  ];

  return (
    <div>
      <PageHeader
        title="教学控制台"
        subtitle="欢迎回来，查看教学概况"
      />

      {/* Stat Cards */}
      <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
        {statCards.map((card, idx) => (
          <Col xs={24} sm={12} lg={6} key={idx}>
            <StatCard {...card} />
          </Col>
        ))}
      </Row>

      <Row gutter={[16, 16]}>
        {/* Recent Courses Table */}
        <Col xs={24} lg={14}>
          <Card
            title={<Space><BookOutlined />最近课程</Space>}
            extra={<a onClick={() => navigate('/teacher/courses')}>查看全部</a>}
          >
            {courses.length === 0 ? (
              <EmptyState description="暂无课程数据" />
            ) : (
              <Table
                dataSource={courses}
                columns={courseColumns}
                rowKey="id"
                pagination={false}
                size="small"
              />
            )}
          </Card>
        </Col>

        {/* Right column */}
        <Col xs={24} lg={10}>
          <Space direction="vertical" style={{ width: '100%' }} size={16}>
            {/* Knowledge Mastery Chart */}
            <Card title={<Space><CheckCircleOutlined />知识点掌握度</Space>}>
              {knowledgeMastery.length === 0 ? (
                <EmptyState description="暂无知识点数据" />
              ) : (
                <GroupedBarChart
                  xAxisData={knowledgeMastery.map((k) => k.name)}
                  series={masterySeries}
                  height={240}
                />
              )}
            </Card>

            {/* Announcements & Todos */}
            <Card
              title={<Space><BellOutlined />最新通知</Space>}
              bodyStyle={{ padding: '12px 24px' }}
            >
              {announcements.length === 0 && todos.length === 0 ? (
                <EmptyState description="暂无通知" />
              ) : (
                <List
                  size="small"
                  dataSource={announcements.slice(0, 3)}
                  renderItem={(item) => (
                    <List.Item style={{ padding: '8px 0' }}>
                      <List.Item.Meta
                        title={
                          <Space size={4}>
                            {item.pinned && <Tag color="red" style={{ fontSize: 10 }}>置顶</Tag>}
                            <Text style={{ fontSize: 13 }}>{item.title}</Text>
                          </Space>
                        }
                        description={<Text type="secondary" style={{ fontSize: 12 }}>{fromNow(item.createdAt)}</Text>}
                      />
                    </List.Item>
                  )}
                />
              )}
            </Card>

            {/* Quick Todos */}
            <Card
              title={<Space><UnorderedListOutlined />待办事项</Space>}
              bodyStyle={{ padding: '12px 24px' }}
            >
              {todos.length === 0 ? (
                <EmptyState description="暂无待办事项" />
              ) : (
                <List
                  size="small"
                  dataSource={todos.slice(0, 5)}
                  renderItem={(item) => (
                    <List.Item style={{ padding: '8px 0' }}>
                      <List.Item.Meta
                        title={
                          <Space size={4}>
                            <Tag
                              color={item.priority === 'HIGH' ? 'red' : item.priority === 'MEDIUM' ? 'orange' : 'blue'}
                              style={{ fontSize: 10 }}
                            >
                              {item.priority === 'HIGH' ? '高' : item.priority === 'MEDIUM' ? '中' : '低'}
                            </Tag>
                            <Text style={{ fontSize: 13 }}>{item.content}</Text>
                          </Space>
                        }
                        description={<Text type="secondary" style={{ fontSize: 12 }}>{fromNow(item.createdAt)}</Text>}
                      />
                    </List.Item>
                  )}
                />
              )}
            </Card>
          </Space>
        </Col>
      </Row>
    </div>
  );
}
