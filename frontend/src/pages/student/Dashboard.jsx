import React, { useState, useEffect } from 'react';
import { Row, Col, Card, Table, List, Tag, Typography } from 'antd';
import {
  BookOutlined,
  FileTextOutlined,
  ClockCircleOutlined,
  TrophyOutlined,
  RightCircleOutlined,
  BellOutlined,
} from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import userApi from '../../api/userApi';
import StatCard from '../../components/common/StatCard';
import BarChart from '../../components/charts/BarChart';
import Loading from '../../components/common/Loading';
import EmptyState from '../../components/common/EmptyState';
import PageHeader from '../../components/common/PageHeader';
import { formatDate } from '../../utils/date';

const { Text, Title } = Typography;

export default function StudentDashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [dashboard, setDashboard] = useState(null);
  const [gradeAnalysis, setGradeAnalysis] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!user?.userId) return;
    const fetchData = async () => {
      setLoading(true);
      setError(null);
      try {
        const [dashRes, gradeRes] = await Promise.all([
          userApi.getStudentDashboard(user.userId),
          userApi.getGradeAnalysis(user.userId),
        ]);
        setDashboard(dashRes.data);
        setGradeAnalysis(gradeRes.data);
      } catch (err) {
        setError(err.message || '加载失败');
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [user?.userId]);

  if (loading) return <Loading />;
  if (error) return <EmptyState description={error} actionText="重试" onAction={() => window.location.reload()} />;
  if (!dashboard) return <EmptyState description="暂无数据" />;

  const statCards = [
    {
      title: '我的课程',
      value: dashboard.courseCount ?? 0,
      icon: <BookOutlined />,
      color: '#1677ff',
      suffix: '门',
    },
    {
      title: '总考试数',
      value: dashboard.totalExams ?? 0,
      icon: <FileTextOutlined />,
      color: '#52c41a',
      suffix: '场',
    },
    {
      title: '待进行考试',
      value: dashboard.pendingExams ?? 0,
      icon: <ClockCircleOutlined />,
      color: '#faad14',
      suffix: '场',
    },
    {
      title: '平均成绩',
      value: dashboard.avgScore ?? 0,
      icon: <TrophyOutlined />,
      color: '#ff4d4f',
      suffix: '分',
      trend: dashboard.scoreTrend,
      trendValue: '较上次',
    },
  ];

  const courseColumns = [
    { title: '课程名称', dataIndex: 'courseName', key: 'courseName', ellipsis: true },
    { title: '进度', dataIndex: 'progress', key: 'progress', width: 120,
      render: (val) => (
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <div style={{ flex: 1, background: '#f0f0f0', borderRadius: 4, height: 8 }}>
            <div style={{ width: `${val || 0}%`, background: '#1677ff', borderRadius: 4, height: 8 }} />
          </div>
          <Text type="secondary" style={{ fontSize: 12 }}>{val || 0}%</Text>
        </div>
      ),
    },
    { title: '教师', dataIndex: 'teacherName', key: 'teacherName', width: 120, ellipsis: true },
    {
      title: '操作', key: 'action', width: 120,
      render: (_, record) => (
        <Tag
          color="blue"
          style={{ cursor: 'pointer' }}
          onClick={() => navigate(`/student/courses/${record.courseId}`)}
        >
          <RightCircleOutlined /> 开始学习
        </Tag>
      ),
    },
  ];

  const pendingExamColumns = [
    { title: '考试名称', dataIndex: 'examName', key: 'examName', ellipsis: true },
    { title: '课程', dataIndex: 'courseName', key: 'courseName', width: 120, ellipsis: true },
    { title: '截止时间', dataIndex: 'endTime', key: 'endTime', width: 160, render: (v) => formatDate(v) },
    {
      title: '操作', key: 'action', width: 100,
      render: (_, record) => (
        <Tag color="green" style={{ cursor: 'pointer' }} onClick={() => navigate(`/student/exams/${record.examId}`)}>
          开始考试
        </Tag>
      ),
    },
  ];

  const gradeChartData = gradeAnalysis?.gradeDistribution || [];

  return (
    <div>
      <PageHeader title="学习仪表盘" subtitle="Overview of your learning progress" />

      {/* Stat Cards */}
      <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
        {statCards.map((card, idx) => (
          <Col xs={12} sm={12} md={6} key={idx}>
            <StatCard {...card} />
          </Col>
        ))}
      </Row>

      <Row gutter={[16, 16]}>
        {/* Recent Courses */}
        <Col xs={24} lg={12}>
          <Card title="最近课程" style={{ height: '100%' }}>
            {dashboard.recentCourses?.length > 0 ? (
              <Table
                dataSource={dashboard.recentCourses}
                columns={courseColumns}
                rowKey="courseId"
                pagination={false}
                size="small"
              />
            ) : (
              <EmptyState description="暂无课程" actionText="浏览课程" onAction={() => navigate('/student/courses')} />
            )}
          </Card>
        </Col>

        {/* Right Column */}
        <Col xs={24} lg={12}>
          <Row gutter={[0, 16]}>
            {/* Grade Distribution */}
            <Col span={24}>
              <Card title="成绩分布" style={{ height: '100%' }}>
                {gradeChartData.length > 0 ? (
                  <BarChart
                    xAxisData={gradeChartData.map((g) => g.courseName || g.name)}
                    seriesData={gradeChartData.map((g) => g.score)}
                    title=""
                    height={220}
                  />
                ) : (
                  <EmptyState description="暂无成绩数据" />
                )}
              </Card>
            </Col>

            {/* Notifications & Pending Exams */}
            <Col span={24}>
              <Card
                title={
                  <span><BellOutlined style={{ marginRight: 8 }} />待办事项</span>
                }
              >
                {dashboard.notifications?.length > 0 && (
                  <List
                    size="small"
                    dataSource={dashboard.notifications?.slice(0, 3)}
                    renderItem={(item) => (
                      <List.Item>
                        <List.Item.Meta
                          avatar={<Tag color={item.type === 'exam' ? 'blue' : 'green'}>{item.type === 'exam' ? '考试' : '通知'}</Tag>}
                          title={<Text style={{ fontSize: 13 }}>{item.title}</Text>}
                          description={<Text type="secondary" style={{ fontSize: 12 }}>{formatDate(item.createdAt)}</Text>}
                        />
                      </List.Item>
                    )}
                  />
                )}
                {dashboard.pendingExamList?.length > 0 && (
                  <Table
                    dataSource={dashboard.pendingExamList}
                    columns={pendingExamColumns}
                    rowKey="examId"
                    pagination={false}
                    size="small"
                    style={{ marginTop: 12 }}
                  />
                )}
                {(!dashboard.notifications?.length && !dashboard.pendingExamList?.length) && (
                  <EmptyState description="暂无待办事项" />
                )}
              </Card>
            </Col>
          </Row>
        </Col>
      </Row>
    </div>
  );
}
