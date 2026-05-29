import React, { useState, useEffect, useCallback } from 'react';
import {
  Card, Table, Tag, Typography, Row, Col, Space, Button, Select,
  Popconfirm, message,
} from 'antd';
import {
  TeamOutlined,
  FileTextOutlined,
  BarChartOutlined,
  BookOutlined,
  BellOutlined,
  UnorderedListOutlined,
  ReloadOutlined,
  PlusOutlined,
  ClockCircleOutlined,
  EditOutlined,
  DeleteOutlined,
  PieChartOutlined,
  ExportOutlined,
  BulbOutlined,
  CheckCircleOutlined,
  EyeOutlined,
} from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import Loading from '../../components/common/Loading';
import EmptyState from '../../components/common/EmptyState';
import { GroupedBarChart } from '../../components/charts/BarChart';
import courseApi from '../../api/courseApi';
import announcementApi from '../../api/announcementApi';
import { formatDate, fromNow } from '../../utils/date';
import './Dashboard.css';

const { Text } = Typography;
const { Option } = Select;

const COURSE_ICON_COLORS = [
  { bg: '#e6f4ff', color: '#1677ff' },
  { bg: '#f9f0ff', color: '#722ed1' },
  { bg: '#f6ffed', color: '#52c41a' },
  { bg: '#fff7e6', color: '#fa8c16' },
];

const TIME_RANGE_OPTIONS = [
  { value: 'week', label: '本周' },
  { value: 'month', label: '本月' },
  { value: 'semester', label: '本学期' },
];

export default function TeacherDashboard() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [dashboardData, setDashboardData] = useState(null);
  const [announcements, setAnnouncements] = useState([]);
  const [selectedCourseId, setSelectedCourseId] = useState(null);
  const [timeRange, setTimeRange] = useState('week');

  const fetchDashboard = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await courseApi.getTeacherDashboard();
      const data = res?.data || res;
      setDashboardData(data);

      const courseList = data?.recentCourses || [];
      if (courseList.length > 0) {
        const courseId = courseList[0].id;
        setSelectedCourseId((prev) => prev ?? courseId);
        try {
          const annRes = await announcementApi.getAnnouncements(courseId, { page: 1, size: 5 });
          const annData = annRes?.data?.content || annRes?.data || annRes || [];
          setAnnouncements(Array.isArray(annData) ? annData : []);
        } catch {
          setAnnouncements([]);
        }
      } else {
        setAnnouncements([]);
      }
    } catch (err) {
      setError(err.message || '获取仪表盘数据失败');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDashboard();
  }, [fetchDashboard]);

  const handleCourseChangeForMastery = (courseId) => {
    setSelectedCourseId(courseId);
  };

  const handleDeleteCourse = async (courseId) => {
    try {
      await courseApi.deleteCourse(courseId);
      message.success('课程已归档');
      fetchDashboard();
    } catch (err) {
      message.error(err.message || '删除失败');
    }
  };

  if (loading && !dashboardData) return <Loading tip="加载仪表盘..." />;

  if (error && !dashboardData) {
    return (
      <EmptyState
        description={error}
        actionText="重试"
        onAction={fetchDashboard}
      />
    );
  }

  const stats = {
    activeStudents: dashboardData?.activeStudentCount ?? dashboardData?.stats?.activeStudents ?? 0,
    avgScore: dashboardData?.avgScore ?? dashboardData?.stats?.avgScore ?? 0,
    pendingGrading: dashboardData?.pendingGradingCount ?? dashboardData?.stats?.pendingGrading ?? 0,
    courseCount: dashboardData?.courseCount ?? dashboardData?.stats?.courseCount ?? 0,
  };

  const courses = dashboardData?.recentCourses || [];
  const knowledgeMastery = dashboardData?.knowledgeMastery || [];
  const todos = dashboardData?.pendingTodos || [];

  const statCards = [
    {
      label: '活跃学生',
      value: stats.activeStudents,
      icon: <TeamOutlined />,
      iconBg: '#e6f4ff',
      iconColor: '#1677ff',
    },
    {
      label: '平均分',
      value: stats.avgScore,
      icon: <BarChartOutlined />,
      iconBg: '#f9f0ff',
      iconColor: '#722ed1',
    },
    {
      label: '待批改试卷',
      value: stats.pendingGrading,
      icon: <FileTextOutlined />,
      iconBg: '#fff1f0',
      iconColor: '#ff4d4f',
    },
    {
      label: '课程数',
      value: stats.courseCount,
      icon: <BookOutlined />,
      iconBg: '#e6f4ff',
      iconColor: '#1677ff',
    },
  ];

  const courseColumns = [
    {
      title: '课程名称',
      dataIndex: 'name',
      key: 'name',
      render: (text, record, index) => {
        const colorSet = COURSE_ICON_COLORS[index % COURSE_ICON_COLORS.length];
        return (
          <Space>
            <span className="course-icon" style={{ background: colorSet.bg, color: colorSet.color }}>
              <BookOutlined />
            </span>
            <a onClick={() => navigate(`/teacher/courses/${record.id}/edit`)}>{text}</a>
          </Space>
        );
      },
    },
    {
      title: '时间',
      dataIndex: 'scheduleTime',
      key: 'scheduleTime',
      width: 140,
      render: (val) => val || '未设置',
    },
    {
      title: '地点',
      dataIndex: 'location',
      key: 'location',
      width: 120,
      render: (val) => val || '未设置',
    },
    {
      title: '学生数量',
      dataIndex: 'studentCount',
      key: 'studentCount',
      width: 100,
      render: (val) => `${val ?? 0}人`,
    },
    {
      title: '最后更新',
      dataIndex: 'updatedAt',
      key: 'updatedAt',
      width: 170,
      render: (val, record) => (
        <Text type="secondary">{formatDate(val || record.createdAt)}</Text>
      ),
    },
    {
      title: '完成率',
      dataIndex: 'progress',
      key: 'progress',
      width: 140,
      render: (val) => {
        const pct = val || 0;
        return (
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <div className="progress-track">
              <div className="progress-fill" style={{ width: `${pct}%` }} />
            </div>
            <Text type="secondary" style={{ fontSize: 12 }}>{pct}%</Text>
          </div>
        );
      },
    },
    {
      title: '操作',
      key: 'action',
      width: 100,
      render: (_, record) => (
        <Space size={0}>
          <span
            className="action-btn-edit"
            role="button"
            tabIndex={0}
            onClick={() => navigate(`/teacher/courses/${record.id}/edit`)}
            onKeyDown={(e) => e.key === 'Enter' && navigate(`/teacher/courses/${record.id}/edit`)}
          >
            <EditOutlined />
          </span>
          <Popconfirm
            title="确定归档该课程？"
            description="归档后课程将不再显示在列表中"
            onConfirm={() => handleDeleteCourse(record.id)}
          >
            <span className="action-btn-delete" role="button" tabIndex={0}>
              <DeleteOutlined />
            </span>
          </Popconfirm>
        </Space>
      ),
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

  const formatAnnouncementDate = (dateStr) => {
    if (!dateStr) return '';
    const d = new Date(dateStr);
    return `${d.getMonth() + 1}月${d.getDate()}日`;
  };

  return (
    <div className="teacher-dashboard">
      <div className="dashboard-page-header">
        <h1 className="dashboard-page-title">教学控制面板</h1>
        <Space>
          <Button icon={<ReloadOutlined />} onClick={fetchDashboard} loading={loading}>
            刷新数据
          </Button>
          <Button
            type="primary"
            icon={<PlusOutlined />}
            onClick={() => navigate('/teacher/courses/create')}
          >
            新建课程
          </Button>
        </Space>
      </div>

      <Row gutter={[16, 16]} style={{ marginBottom: 20 }}>
        {statCards.map((card) => (
          <Col xs={24} sm={12} lg={6} key={card.label}>
            <div className="stat-card">
              <div>
                <div className="stat-label">{card.label}</div>
                <div className="stat-value">{card.value}</div>
              </div>
              <div
                className="stat-icon-wrap"
                style={{ background: card.iconBg, color: card.iconColor }}
              >
                {card.icon}
              </div>
            </div>
          </Col>
        ))}
      </Row>

      <Card
        className="panel-card"
        title={(
          <span>
            <ClockCircleOutlined className="panel-title-icon" />
            最近课程
          </span>
        )}
        extra={(
          <Button
            className="view-all-btn"
            icon={<EyeOutlined />}
            onClick={() => navigate('/teacher/courses')}
          >
            查看全部
          </Button>
        )}
      >
        {courses.length === 0 ? (
          <EmptyState
            description="暂无课程数据"
            actionText="新建课程"
            onAction={() => navigate('/teacher/courses/create')}
          />
        ) : (
          <Table
            className="courses-table"
            dataSource={courses}
            columns={courseColumns}
            rowKey="id"
            pagination={false}
            size="middle"
          />
        )}
      </Card>

      <Card
        className="panel-card"
        title={(
          <span>
            <BarChartOutlined className="panel-title-icon" />
            知识点掌握情况
          </span>
        )}
        extra={(
          <Space wrap>
            <Select
              style={{ width: 200 }}
              value={selectedCourseId}
              onChange={handleCourseChangeForMastery}
              placeholder="选择课程"
            >
              {courses.map((c) => (
                <Option key={c.id} value={c.id}>{c.name}</Option>
              ))}
            </Select>
            <Select
              style={{ width: 100 }}
              value={timeRange}
              onChange={setTimeRange}
            >
              {TIME_RANGE_OPTIONS.map((o) => (
                <Option key={o.value} value={o.value}>{o.label}</Option>
              ))}
            </Select>
            <Button type="primary" icon={<ExportOutlined />} onClick={() => message.info('导出功能开发中')}>
              导出
            </Button>
          </Space>
        )}
      >
        <div className="mastery-legend">
          <span><span className="dot" style={{ background: '#52c41a' }} />优秀掌握 (&gt;=80%学生)</span>
          <span><span className="dot" style={{ background: '#faad14' }} />良好掌握 (60-80%学生)</span>
          <span><span className="dot" style={{ background: '#ff4d4f' }} />需要强化 (&lt;60%学生)</span>
        </div>

        {knowledgeMastery.length === 0 ? (
          <div className="mastery-empty">
            <PieChartOutlined className="empty-icon" />
            <div style={{ fontSize: 16, color: '#595959', marginBottom: 8 }}>暂无学习掌握度数据</div>
            <Text type="secondary" style={{ display: 'block', marginBottom: 24 }}>
              完成课程测评后，这里会显示学生的知识掌握情况分析
            </Text>
            <Space>
              <Button type="primary" icon={<ReloadOutlined />} onClick={fetchDashboard}>
                刷新数据
              </Button>
              <Button
                icon={<BulbOutlined />}
                style={{ background: '#faad14', borderColor: '#faad14', color: '#fff' }}
                onClick={() => message.info('诊断功能开发中，请先完成课程测评')}
              >
                诊断问题
              </Button>
            </Space>
          </div>
        ) : (
          <GroupedBarChart
            xAxisData={knowledgeMastery.map((k) => k.name)}
            series={masterySeries}
            height={280}
          />
        )}
      </Card>

      <Row gutter={16}>
        <Col xs={24} lg={12}>
          <Card
            className="panel-card"
            title={(
              <span>
                <BellOutlined className="panel-title-icon" />
                最新通知
              </span>
            )}
          >
            {announcements.length === 0 ? (
              <EmptyState description="暂无通知" />
            ) : (
              announcements.slice(0, 5).map((item) => (
                <div key={item.id} className="notification-item">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                    <div className="notification-title">{item.title}</div>
                    <Text type="secondary" style={{ fontSize: 13, flexShrink: 0, marginLeft: 12 }}>
                      {formatAnnouncementDate(item.createdAt) || fromNow(item.createdAt)}
                    </Text>
                  </div>
                  <div className="notification-meta">
                    <Tag color="processing" style={{ margin: 0 }}>系统通知</Tag>
                    <Text type="secondary">对象：教师</Text>
                  </div>
                </div>
              ))
            )}
          </Card>
        </Col>

        <Col xs={24} lg={12}>
          <Card
            className="panel-card"
            title={(
              <span>
                <UnorderedListOutlined className="panel-title-icon" />
                待办事项
              </span>
            )}
            extra={(
              <Button
                className="mark-all-btn"
                size="small"
                icon={<CheckCircleOutlined />}
                onClick={() => {
                  if (todos.length === 0) {
                    message.info('暂无待办事项');
                  } else {
                    message.success('已全部标记');
                  }
                }}
              >
                全部标记
              </Button>
            )}
          >
            {todos.length === 0 ? (
              <div className="todo-empty">
                <CheckCircleOutlined className="empty-icon" />
                <div style={{ fontSize: 15, color: '#595959', marginBottom: 8 }}>暂无待办事项</div>
                <Text type="secondary">
                  创建课程或发布测评后，相关任务会显示在这里
                </Text>
              </div>
            ) : (
              todos.slice(0, 5).map((item) => (
                <div key={item.id} className="notification-item">
                  <Space>
                    <Tag color={item.priority === 'HIGH' ? 'red' : 'blue'}>
                      {item.priority === 'HIGH' ? '高' : '中'}
                    </Tag>
                    <Text>{item.content}</Text>
                  </Space>
                  <div style={{ marginTop: 4 }}>
                    <Text type="secondary" style={{ fontSize: 12 }}>{fromNow(item.createdAt)}</Text>
                  </div>
                </div>
              ))
            )}
          </Card>
        </Col>
      </Row>
    </div>
  );
}
