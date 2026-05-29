import React, { useState, useEffect, useCallback } from 'react';
import {
  Card, Select, Space, Typography, Row, Col, Table, Tag,
  Spin, Tabs, message, Statistic, DatePicker,
} from 'antd';
import {
  BarChartOutlined, LineChartOutlined, RadarChartOutlined,
  HeatMapOutlined, TableOutlined,
} from '@ant-design/icons';
import PageHeader from '../../components/common/PageHeader';
import EmptyState from '../../components/common/EmptyState';
import BarChart from '../../components/charts/BarChart';
import LineChart from '../../components/charts/LineChart';
import RadarChart from '../../components/charts/RadarChart';
import HeatmapChart from '../../components/charts/HeatmapChart';
import PieChart from '../../components/charts/PieChart';
import courseApi from '../../api/courseApi';
import examApi from '../../api/examApi';

const { Text, Title } = Typography;
const { Option } = Select;
const { RangePicker } = DatePicker;

export default function TeacherLearningAnalytics() {
  const [courses, setCourses] = useState([]);
  const [selectedCourse, setSelectedCourse] = useState(null);
  const [loading, setLoading] = useState(false);
  const [courseAnalysis, setCourseAnalysis] = useState(null);
  const [examAnalysis, setExamAnalysis] = useState(null);
  const [selectedExam, setSelectedExam] = useState(null);
  const [activeTab, setActiveTab] = useState('overview');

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

  const fetchCourseAnalysis = useCallback(async (courseId) => {
    if (!courseId) return;
    setLoading(true);
    try {
      const res = await examApi.getCourseExamAnalysis(courseId);
      setCourseAnalysis(res?.data || res);
    } catch (err) {
      message.error(err.message || '获取课程分析失败');
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchExamAnalysis = useCallback(async (examId) => {
    if (!examId) return;
    try {
      const res = await examApi.getExamAnalysis(examId);
      setExamAnalysis(res?.data || res);
    } catch (err) {
      message.error(err.message || '获取考试分析失败');
    }
  }, []);

  useEffect(() => {
    fetchCourses();
  }, [fetchCourses]);

  useEffect(() => {
    if (selectedCourse) {
      fetchCourseAnalysis(selectedCourse);
    }
  }, [selectedCourse, fetchCourseAnalysis]);

  const handleCourseChange = (value) => {
    setSelectedCourse(value);
    setExamAnalysis(null);
    setSelectedExam(null);
  };

  const handleExamSelect = (examId) => {
    setSelectedExam(examId);
    fetchExamAnalysis(examId);
  };

  // Derived data
  const exams = courseAnalysis?.exams || [];
  const scoreDistribution = courseAnalysis?.scoreDistribution || examAnalysis?.scoreDistribution || [];
  const scoreTrend = courseAnalysis?.scoreTrend || examAnalysis?.scoreTrend || [];
  const errorRateData = courseAnalysis?.errorRateData || examAnalysis?.errorRateData || [];
  const capabilityRadar = courseAnalysis?.capabilityRadar || examAnalysis?.capabilityRadar || [];
  const knowledgeHeatmap = courseAnalysis?.knowledgeHeatmap || examAnalysis?.knowledgeHeatmap || [];
  const overviewStats = courseAnalysis?.overview || {};

  // Score distribution chart data
  const distLabels = scoreDistribution.map((d) => d.range || d.label);
  const distValues = scoreDistribution.map((d) => d.count || d.value);

  // Score trend data
  const trendXData = scoreTrend.map((d) => d.examName || d.date || d.label);
  const trendSeries = scoreTrend.length > 0
    ? [
        { name: '平均分', data: scoreTrend.map((d) => d.avgScore || d.average) },
        { name: '最高分', data: scoreTrend.map((d) => d.maxScore || d.max) },
        { name: '最低分', data: scoreTrend.map((d) => d.minScore || d.min) },
      ]
    : [];

  // Error rate table columns
  const errorColumns = [
    { title: '题目/知识点', dataIndex: 'name', key: 'name', ellipsis: true },
    {
      title: '错误率',
      dataIndex: 'errorRate',
      key: 'errorRate',
      width: 120,
      render: (val) => {
        const pct = typeof val === 'number' ? val : parseFloat(val) || 0;
        return (
          <Space>
            <div style={{
              width: 60, height: 6, background: '#f0f0f0', borderRadius: 3, overflow: 'hidden',
            }}>
              <div style={{
                width: `${pct}%`, height: '100%',
                background: pct > 70 ? '#ff4d4f' : pct > 40 ? '#faad14' : '#52c41a',
                borderRadius: 3,
              }} />
            </div>
            <Text style={{
              color: pct > 70 ? '#ff4d4f' : pct > 40 ? '#faad14' : '#52c41a',
              fontWeight: 600,
            }}>
              {pct.toFixed(1)}%
            </Text>
          </Space>
        );
      },
    },
    { title: '题型', dataIndex: 'typeLabel', key: 'typeLabel', width: 100 },
    { title: '作答人数', dataIndex: 'answerCount', key: 'answerCount', width: 90 },
  ];

  // Capability radar
  const radarIndicators = capabilityRadar.map((d) => ({
    name: d.name || d.label,
    max: d.max || 100,
  }));
  const radarData = radarIndicators.length > 0
    ? [{ name: '本课程', value: capabilityRadar.map((d) => d.score || d.value) }]
    : [];

  // Heatmap data
  const heatmapXData = knowledgeHeatmap.xData || knowledgeHeatmap.knowledgePoints || [];
  const heatmapYData = knowledgeHeatmap.yData || knowledgeHeatmap.exams || [];
  const heatmapData = knowledgeHeatmap.data || knowledgeHeatmap.values || [];

  const renderOverview = () => (
    <div>
      {/* Stat cards */}
      <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
        <Col xs={12} md={6}>
          <Card size="small">
            <Statistic title="考试总数" value={overviewStats.examCount || exams.length || 0} />
          </Card>
        </Col>
        <Col xs={12} md={6}>
          <Card size="small">
            <Statistic title="平均分" value={overviewStats.avgScore || '-'} suffix={overviewStats.avgScore ? '分' : ''} />
          </Card>
        </Col>
        <Col xs={12} md={6}>
          <Card size="small">
            <Statistic title="最高分" value={overviewStats.maxScore || '-'} suffix={overviewStats.maxScore ? '分' : ''} />
          </Card>
        </Col>
        <Col xs={12} md={6}>
          <Card size="small">
            <Statistic title="及格率" value={overviewStats.passRate || '-'} suffix={overviewStats.passRate ? '%' : ''} />
          </Card>
        </Col>
      </Row>

      <Row gutter={[16, 16]}>
        {/* Score Distribution */}
        <Col xs={24} lg={12}>
          <Card title={<Space><BarChartOutlined />成绩分布</Space>}>
            {scoreDistribution.length === 0 ? (
              <EmptyState description="暂无成绩分布数据" />
            ) : (
              <BarChart
                xAxisData={distLabels}
                seriesData={distValues}
                height={280}
                title="分数段人数分布"
              />
            )}
          </Card>
        </Col>

        {/* Score Trend */}
        <Col xs={24} lg={12}>
          <Card title={<Space><LineChartOutlined />成绩趋势</Space>}>
            {trendSeries.length === 0 || trendSeries[0].data.length === 0 ? (
              <EmptyState description="暂无成绩趋势数据" />
            ) : (
              <LineChart
                xAxisData={trendXData}
                series={trendSeries}
                height={280}
                title="历次考试分数趋势"
                areaStyle
              />
            )}
          </Card>
        </Col>
      </Row>
    </div>
  );

  const renderErrorAnalysis = () => (
    <Row gutter={[16, 16]}>
      <Col xs={24}>
        <Card title={<Space><TableOutlined />错题/知识点错误率</Space>}>
          {errorRateData.length === 0 ? (
            <EmptyState description="暂无错题数据" />
          ) : (
            <Table
              dataSource={errorRateData}
              columns={errorColumns}
              rowKey={(r) => r.id || r.name}
              pagination={{ pageSize: 10, showSizeChanger: true }}
              size="middle"
            />
          )}
        </Card>
      </Col>
    </Row>
  );

  const renderCapabilityRadar = () => (
    <Row gutter={[16, 16]}>
      <Col xs={24} lg={12}>
        <Card title={<Space><RadarChartOutlined />能力雷达图</Space>}>
          {radarIndicators.length === 0 ? (
            <EmptyState description="暂无能力数据" />
          ) : (
            <RadarChart
              indicators={radarIndicators}
              data={radarData}
              height={360}
            />
          )}
        </Card>
      </Col>
      <Col xs={24} lg={12}>
        <Card title={<Space><RadarChartOutlined />能力对比</Space>}>
          {radarIndicators.length === 0 ? (
            <EmptyState description="暂无能力数据" />
          ) : (
            <RadarChart
              indicators={radarIndicators}
              data={[
                { name: '本课程', value: capabilityRadar.map((d) => d.score || d.value) },
                { name: '年级平均', value: capabilityRadar.map((d) => d.gradeAvg || d.average || 50) },
              ]}
              height={360}
            />
          )}
        </Card>
      </Col>
    </Row>
  );

  const renderKnowledgeHeatmap = () => (
    <Row gutter={[16, 16]}>
      <Col xs={24}>
        <Card title={<Space><HeatMapOutlined />知识点掌握热力图</Space>}>
          {heatmapData.length === 0 ? (
            <EmptyState description="暂无热力图数据" />
          ) : (
            <HeatmapChart
              xData={heatmapXData}
              yData={heatmapYData}
              data={heatmapData}
              height={400}
              title="知识点掌握程度(%)"
            />
          )}
        </Card>
      </Col>
    </Row>
  );

  const tabItems = [
    {
      key: 'overview',
      label: <span><BarChartOutlined /> 总览</span>,
      children: renderOverview(),
    },
    {
      key: 'error',
      label: <span><TableOutlined /> 错题分析</span>,
      children: renderErrorAnalysis(),
    },
    {
      key: 'radar',
      label: <span><RadarChartOutlined /> 能力雷达</span>,
      children: renderCapabilityRadar(),
    },
    {
      key: 'heatmap',
      label: <span><HeatMapOutlined /> 知识热力图</span>,
      children: renderKnowledgeHeatmap(),
    },
  ];

  return (
    <div>
      <PageHeader
        title="学情分析"
        subtitle="多维度学习数据分析与可视化"
        extra={
          <Space>
            <Select
              placeholder="选择课程"
              style={{ width: 220 }}
              value={selectedCourse}
              onChange={handleCourseChange}
            >
              {courses.map((c) => (
                <Option key={c.id} value={c.id}>{c.name}</Option>
              ))}
            </Select>
            {exams.length > 0 && (
              <Select
                placeholder="选择考试（可选）"
                style={{ width: 200 }}
                value={selectedExam}
                onChange={handleExamSelect}
                allowClear
              >
                {exams.map((e) => (
                  <Option key={e.id} value={e.id}>{e.title || e.name}</Option>
                ))}
              </Select>
            )}
          </Space>
        }
      />

      {!selectedCourse ? (
        <EmptyState description="请先选择课程" />
      ) : (
        <Card>
          <Tabs
            activeKey={activeTab}
            onChange={setActiveTab}
            items={tabItems}
            tabBarExtraContent={
              selectedExam && activeTab === 'overview' && (
                <Tag color="blue" style={{ marginRight: 0 }}>
                  当前筛选：{exams.find((e) => e.id === selectedExam)?.title || selectedExam}
                </Tag>
              )
            }
          />
        </Card>
      )}
    </div>
  );
}
