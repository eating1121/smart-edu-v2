import React, { useState, useEffect, useCallback } from 'react';
import {
  Row, Col, Card, Typography, Progress, Tag, Divider, Table,
  Spin, Alert, Button,
} from 'antd';
import {
  ReloadOutlined, UserOutlined, TeamOutlined, BookOutlined,
  FileTextOutlined, ExperimentOutlined,
} from '@ant-design/icons';
import ReactEChartsCore from 'echarts-for-react';
import monitorApi from '../../api/monitorApi';

const { Title, Text } = Typography;

// ──────────────────────────────────────────────
// Mock Data (charts & derived stats)
// ──────────────────────────────────────────────
const MOCK_WEEKDAYS = ['周一', '周二', '周三', '周四', '周五', '周六', '周日'];

const MOCK_TEACHER_WEEKDAY = {
  weekdays: MOCK_WEEKDAYS,
  values: [85, 92, 88, 95, 78, 45, 20],
};

const MOCK_STUDENT_WEEKDAY = {
  weekdays: MOCK_WEEKDAYS,
  values: [320, 380, 350, 410, 290, 180, 95],
};

const MOCK_TEACHER_MODULES = ['教学大纲', '教案制作', '考试生成', '智能批改', '学情分析'];
const MOCK_STUDENT_MODULES = ['课程学习', '考试作答', '错题复习', 'AI助手'];

const MOCK_EFFICIENCY = {
  avgPrepTime: 45,
  avgReviseTime: 18,
  avgDesignTime: 30,
  avgDesignReviseTime: 12,
};

const MOCK_COURSE_OPTIMIZATION = [
  { rank: 1, courseName: '高等数学', passRate: 72.5, suggestion: '建议增加课后习题讲解视频与在线答疑时段' },
  { rank: 2, courseName: '大学物理', passRate: 68.3, suggestion: '建议增加实验环节和案例分析，提升实践理解' },
  { rank: 3, courseName: '数据结构', passRate: 65.8, suggestion: '建议补充基础算法可视化演示与编程练习' },
  { rank: 4, courseName: '线性代数', passRate: 70.1, suggestion: '增加矩阵运算的几何意义讲解与可视化工具' },
  { rank: 5, courseName: '程序设计', passRate: 74.6, suggestion: '增加代码审查环节与结对编程实践机会' },
];

const MOCK_ACCURACY_MONTHS = ['1月', '2月', '3月', '4月', '5月', '6月'];
const MOCK_ACCURACY_VALUES = [76, 78, 82, 80, 85, 88];

const MOCK_KNOWLEDGE_MASTERY = [
  { name: '微积分基础', percent: 85 },
  { name: '线性代数', percent: 72 },
  { name: '数据结构', percent: 68 },
  { name: '算法设计', percent: 60 },
  { name: '概率统计', percent: 78 },
];

const MOCK_ERROR_FREQUENCY = [
  { name: '三角函数求导', count: 156 },
  { name: '矩阵乘法运算', count: 132 },
  { name: '链表操作', count: 118 },
  { name: '递归函数', count: 105 },
  { name: '微积分中值定理', count: 89 },
];

// ── ECharts option factories ──

function makeLineOption(labels, values, color = '#1677ff') {
  return {
    tooltip: { trigger: 'axis' },
    grid: { left: 48, right: 16, top: 16, bottom: 28 },
    xAxis: {
      type: 'category',
      data: labels,
      boundaryGap: false,
      axisLabel: { fontSize: 11 },
    },
    yAxis: { type: 'value', splitLine: { lineStyle: { color: '#f0f0f0' } } },
    series: [
      {
        type: 'line',
        data: values,
        smooth: true,
        symbol: 'circle',
        symbolSize: 6,
        lineStyle: { width: 2, color },
        areaStyle: {
          color: {
            type: 'linear',
            x: 0, y: 0, x2: 0, y2: 1,
            colorStops: [
              { offset: 0, color: `${color}40` },
              { offset: 1, color: `${color}05` },
            ],
          },
        },
        itemStyle: { color },
      },
    ],
  };
}

function makeHorizontalBarOption(labels, values, color = '#ff4d4f') {
  return {
    tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
    grid: { left: 90, right: 24, top: 8, bottom: 28 },
    xAxis: { type: 'value', splitLine: { lineStyle: { color: '#f0f0f0' } } },
    yAxis: {
      type: 'category',
      data: labels,
      axisLabel: { fontSize: 11 },
    },
    series: [
      {
        type: 'bar',
        data: values,
        itemStyle: { borderRadius: [0, 4, 4, 0], color },
        barMaxWidth: 22,
      },
    ],
  };
}

// ── Optimization table columns ──
const OPTIMIZATION_COLUMNS = [
  {
    title: '排名',
    dataIndex: 'rank',
    key: 'rank',
    width: 64,
    align: 'center',
    render: (v) => (
      <Text strong style={{ color: v <= 3 ? '#1677ff' : '#666' }}>{v}</Text>
    ),
  },
  {
    title: '课程名称',
    dataIndex: 'courseName',
    key: 'courseName',
  },
  {
    title: '通过率',
    dataIndex: 'passRate',
    key: 'passRate',
    width: 100,
    align: 'center',
    render: (v) => (
      <span>
        <Progress
          percent={v}
          size="small"
          strokeColor={v >= 70 ? '#52c41a' : v >= 60 ? '#faad14' : '#ff4d4f'}
          trailColor="#f0f0f0"
          format={(p) => `${p}%`}
          style={{ width: 80, display: 'inline-block' }}
        />
      </span>
    ),
  },
  {
    title: '优化建议',
    dataIndex: 'suggestion',
    key: 'suggestion',
    render: (v) => <Text style={{ color: '#666' }}>{v}</Text>,
  },
];

// ── Stat card using admin-stat-card CSS classes ──
const STAT_CARDS = [
  { key: 'totalUsers', label: '总用户数', icon: <UserOutlined />, colorClass: 'blue' },
  { key: 'teacherCount', label: '教师数量', icon: <TeamOutlined />, colorClass: 'green' },
  { key: 'studentCount', label: '学生数量', icon: <TeamOutlined />, colorClass: 'orange' },
  { key: 'courseCount', label: '课程数量', icon: <BookOutlined />, colorClass: 'purple' },
];

// ── Module colours ──
const MODULE_COLORS = ['#1677ff', '#52c41a', '#fa8c16', '#722ed1', '#eb2f96'];

// ══════════════════════════════════════════════
// Component
// ══════════════════════════════════════════════
export default function SystemDashboard() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [stats, setStats] = useState(null);

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await monitorApi.getAdminDashboard();
      setStats(res.data || res);
    } catch (err) {
      setError(err.message || '加载仪表盘数据失败');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // ── Derived values (API or fallback mock) ──
  const s = stats || {};
  const displayStats = {
    totalUsers: s.totalUsers ?? 2847,
    teacherCount: s.teacherCount ?? 186,
    studentCount: s.studentCount ?? 2561,
    courseCount: s.courseCount ?? 124,
  };

  // ── Chart options ──
  const teacherChartOption = makeLineOption(
    MOCK_TEACHER_WEEKDAY.weekdays,
    MOCK_TEACHER_WEEKDAY.values,
    '#1677ff',
  );

  const studentChartOption = makeLineOption(
    MOCK_STUDENT_WEEKDAY.weekdays,
    MOCK_STUDENT_WEEKDAY.values,
    '#52c41a',
  );

  const accuracyChartOption = makeLineOption(
    MOCK_ACCURACY_MONTHS,
    MOCK_ACCURACY_VALUES,
    '#722ed1',
  );

  const errorChartOption = makeHorizontalBarOption(
    MOCK_ERROR_FREQUENCY.map((d) => d.name).reverse(),
    MOCK_ERROR_FREQUENCY.map((d) => d.count).reverse(),
    '#ff4d4f',
  );

  if (loading) {
    return (
      <div style={{ padding: 24, display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: 400 }}>
        <Spin size="large" tip="正在加载仪表盘数据..." />
      </div>
    );
  }

  if (error) {
    return (
      <div style={{ padding: 24 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
          <div>
            <Title level={4} style={{ margin: 0 }}>系统仪表盘</Title>
            <Text type="secondary">System Dashboard</Text>
          </div>
          <Button icon={<ReloadOutlined />} onClick={fetchData} type="primary">重新加载</Button>
        </div>
        <Alert
          type="error"
          message="加载失败"
          description={error}
          showIcon
          action={<a onClick={fetchData} style={{ cursor: 'pointer' }}>重试</a>}
        />
      </div>
    );
  }

  return (
    <div style={{ padding: 24 }}>
      {/* ── Header ── */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
        <div>
          <Title level={4} style={{ margin: 0 }}>系统仪表盘</Title>
          <Text type="secondary">System Dashboard</Text>
        </div>
        <Button icon={<ReloadOutlined />} onClick={fetchData} type="primary">
          刷新数据
        </Button>
      </div>

      {/* ══════════════════════════════════════
          Stats Cards Row
          ══════════════════════════════════════ */}
      <Row gutter={[16, 16]}>
        {STAT_CARDS.map((card) => (
          <Col xs={12} sm={6} key={card.key}>
            <div className="admin-stat-card">
              <div className={`admin-stat-icon ${card.colorClass}`}>
                {card.icon}
              </div>
              <div className="admin-stat-info">
                <div className="label">{card.label}</div>
                <div className="value">{displayStats[card.key]}</div>
              </div>
            </div>
          </Col>
        ))}
      </Row>

      {/* ══════════════════════════════════════
          Section 1: 使用统计
          ══════════════════════════════════════ */}
      <Card
        title={<span style={{ fontSize: 16, fontWeight: 600 }}>使用统计</span>}
        style={{ marginTop: 24 }}
        bodyStyle={{ padding: 20 }}
      >
        <Row gutter={24}>
          {/* Left: Teacher */}
          <Col xs={24} md={12}>
            <Title level={5} style={{ marginTop: 0 }}>教师使用统计</Title>
            <ReactEChartsCore option={teacherChartOption} style={{ height: 260 }} />
            <div style={{ marginTop: 16, display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              {MOCK_TEACHER_MODULES.map((mod, i) => (
                <Tag key={mod} color={MODULE_COLORS[i % MODULE_COLORS.length]}>{mod}</Tag>
              ))}
            </div>
          </Col>

          {/* Right: Student */}
          <Col xs={24} md={12}>
            <Title level={5} style={{ marginTop: 0 }}>学生使用统计</Title>
            <ReactEChartsCore option={studentChartOption} style={{ height: 260 }} />
            <div style={{ marginTop: 16, display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              {MOCK_STUDENT_MODULES.map((mod, i) => (
                <Tag key={mod} color={MODULE_COLORS[i % MODULE_COLORS.length]}>{mod}</Tag>
              ))}
            </div>
          </Col>
        </Row>
      </Card>

      {/* ══════════════════════════════════════
          Section 2: 教学效率指数
          ══════════════════════════════════════ */}
      <Card
        title={<span style={{ fontSize: 16, fontWeight: 600 }}>教学效率指数</span>}
        style={{ marginTop: 24 }}
        bodyStyle={{ padding: 20 }}
      >
        <Row gutter={48}>
          {/* ── 备课与修正耗时 ── */}
          <Col xs={24} md={12}>
            <div
              style={{
                background: 'linear-gradient(135deg, #e6f4ff 0%, #f0f5ff 100%)',
                borderRadius: 8,
                padding: '14px 20px',
                marginBottom: 20,
              }}
            >
              <Text strong style={{ fontSize: 15, color: '#1677ff' }}>
                <FileTextOutlined style={{ marginRight: 8 }} />
                备课与修正耗时
              </Text>
            </div>
            <Row gutter={[16, 16]}>
              <Col span={12}>
                <div style={{ textAlign: 'center', padding: '12px 0' }}>
                  <Title level={2} style={{ color: '#1677ff', margin: 0 }}>
                    {MOCK_EFFICIENCY.avgPrepTime}
                  </Title>
                  <Text type="secondary" style={{ fontSize: 13 }}>平均备课时间 (分钟)</Text>
                </div>
              </Col>
              <Col span={12}>
                <div style={{ textAlign: 'center', padding: '12px 0' }}>
                  <Title level={2} style={{ color: '#52c41a', margin: 0 }}>
                    {MOCK_EFFICIENCY.avgReviseTime}
                  </Title>
                  <Text type="secondary" style={{ fontSize: 13 }}>平均修正时间 (分钟)</Text>
                </div>
              </Col>
            </Row>
          </Col>

          {/* ── 课后练习设计 ── */}
          <Col xs={24} md={12}>
            <div
              style={{
                background: 'linear-gradient(135deg, #fff7e6 0%, #fffbe6 100%)',
                borderRadius: 8,
                padding: '14px 20px',
                marginBottom: 20,
              }}
            >
              <Text strong style={{ fontSize: 15, color: '#fa8c16' }}>
                <ExperimentOutlined style={{ marginRight: 8 }} />
                课后练习设计
              </Text>
            </div>
            <Row gutter={[16, 16]}>
              <Col span={12}>
                <div style={{ textAlign: 'center', padding: '12px 0' }}>
                  <Title level={2} style={{ color: '#fa8c16', margin: 0 }}>
                    {MOCK_EFFICIENCY.avgDesignTime}
                  </Title>
                  <Text type="secondary" style={{ fontSize: 13 }}>平均设计时间 (分钟)</Text>
                </div>
              </Col>
              <Col span={12}>
                <div style={{ textAlign: 'center', padding: '12px 0' }}>
                  <Title level={2} style={{ color: '#722ed1', margin: 0 }}>
                    {MOCK_EFFICIENCY.avgDesignReviseTime}
                  </Title>
                  <Text type="secondary" style={{ fontSize: 13 }}>平均修正时间 (分钟)</Text>
                </div>
              </Col>
            </Row>
          </Col>
        </Row>
      </Card>

      {/* ══════════════════════════════════════
          Section 3: 课程优化建议
          ══════════════════════════════════════ */}
      <Card
        title={<span style={{ fontSize: 16, fontWeight: 600 }}>课程优化建议</span>}
        style={{ marginTop: 24 }}
        bodyStyle={{ padding: 0 }}
      >
        <Table
          dataSource={MOCK_COURSE_OPTIMIZATION}
          columns={OPTIMIZATION_COLUMNS}
          rowKey="rank"
          pagination={false}
          size="middle"
        />
      </Card>

      {/* ══════════════════════════════════════
          Section 4: 学生学习效果
          ══════════════════════════════════════ */}
      <Card
        title={<span style={{ fontSize: 16, fontWeight: 600 }}>学生学习效果</span>}
        style={{ marginTop: 24 }}
        bodyStyle={{ padding: 20 }}
      >
        <Row gutter={24}>
          {/* Left: Accuracy Trend */}
          <Col xs={24} md={8}>
            <Title level={5} style={{ marginTop: 0 }}>平均正确率趋势</Title>
            <ReactEChartsCore option={accuracyChartOption} style={{ height: 240 }} />
          </Col>

          {/* Middle: Knowledge Mastery */}
          <Col xs={24} md={8}>
            <Title level={5} style={{ marginTop: 0 }}>知识点掌握情况</Title>
            <div style={{ paddingTop: 8 }}>
              {MOCK_KNOWLEDGE_MASTERY.map((item) => (
                <div key={item.name} style={{ marginBottom: 14 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                    <Text style={{ fontSize: 13 }}>{item.name}</Text>
                    <Text style={{ fontSize: 13, color: '#1677ff', fontWeight: 600 }}>{item.percent}%</Text>
                  </div>
                  <Progress
                    percent={item.percent}
                    size="small"
                    strokeColor={{
                      '0%': '#1677ff',
                      '100%': item.percent >= 80 ? '#52c41a' : item.percent >= 60 ? '#1677ff' : '#faad14',
                    }}
                    trailColor="#f0f0f0"
                    showInfo={false}
                  />
                </div>
              ))}
            </div>
          </Col>

          {/* Right: High-frequency Errors */}
          <Col xs={24} md={8}>
            <Title level={5} style={{ marginTop: 0 }}>高频错误知识点</Title>
            <ReactEChartsCore option={errorChartOption} style={{ height: 240 }} />
          </Col>
        </Row>
      </Card>

      <Divider style={{ margin: '32px 0 0' }} />
    </div>
  );
}
