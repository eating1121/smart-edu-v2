import React, { useState, useEffect, useRef } from 'react';
import { Card, Select, Spin, Empty, Typography, Tag } from 'antd';
import ReactEChartsCore from 'echarts-for-react';
import { useAuth } from '../../hooks/useAuth';
import courseApi from '../../api/courseApi';
import userApi from '../../api/userApi';
import PageHeader from '../../components/common/PageHeader';

const { Text } = Typography;

/**
 * Color mastered nodes green, weak nodes yellow, unfamiliar nodes red.
 */
function masteryColor(mastery) {
  if (!mastery) return '#999';
  if (mastery >= 80) return '#52c41a';
  if (mastery >= 50) return '#faad14';
  return '#ff4d4f';
}

function masteryLabel(mastery) {
  if (mastery === undefined || mastery === null) return '未知';
  if (mastery >= 80) return '已掌握';
  if (mastery >= 50) return '需巩固';
  return '待加强';
}

export default function KnowledgeGraph() {
  const { user } = useAuth();
  const chartRef = useRef(null);
  const [courses, setCourses] = useState([]);
  const [selectedCourseId, setSelectedCourseId] = useState(undefined);
  const [loading, setLoading] = useState(false);
  const [graphData, setGraphData] = useState(null);
  const [error, setError] = useState(null);

  // Load enrolled courses on mount
  useEffect(() => {
    if (!user?.userId) return;
    (async () => {
      try {
        const res = await userApi.getStudentCourses(user.userId);
        setCourses(Array.isArray(res.data) ? res.data : []);
        if (res.data?.length > 0) {
          setSelectedCourseId(res.data[0].courseId);
        }
      } catch {
        // handled by interceptor
      }
    })();
  }, [user?.userId]);

  // Load graph when course selected
  useEffect(() => {
    if (!selectedCourseId) {
      setGraphData(null);
      return;
    }
    (async () => {
      setLoading(true);
      setError(null);
      try {
        const res = await courseApi.getKnowledgeGraph(selectedCourseId);
        const data = res.data;
        if (!data || (!data.nodes?.length && !data.edges?.length)) {
          setGraphData(null);
          return;
        }
        // Transform nodes to echarts graph format
        const nodes = (data.nodes || []).map((n) => ({
          id: n.id || n.name,
          name: n.name,
          value: n.description || n.name,
          itemStyle: {
            color: masteryColor(n.mastery),
          },
          symbolSize: Math.max(30, Math.min(80, (n.mastery || 50) / 100 * 50 + 30)),
          label: {
            show: true,
            fontSize: 12,
            fontWeight: 'bold',
            color: '#333',
          },
          mastery: n.mastery,
          category: n.category || 'default',
        }));

        const categories = [...new Set(nodes.map((n) => n.category))].map((cat) => ({
          name: cat,
          itemStyle: { color: '#999' },
        }));

        const edges = (data.edges || []).map((e) => ({
          source: e.source || e.from,
          target: e.target || e.to,
          label: {
            show: !!e.label,
            formatter: e.label || '',
            fontSize: 10,
            color: '#999',
          },
          lineStyle: {
            color: '#ddd',
            width: e.weight ? Math.min(4, Math.max(1, e.weight / 20)) : 1.5,
            curveness: 0.2,
          },
        }));

        setGraphData({ nodes, edges, categories });
      } catch (err) {
        setError(err.message || '加载知识图谱失败');
      } finally {
        setLoading(false);
      }
    })();
  }, [selectedCourseId]);

  const getOption = () => {
    if (!graphData) return {};
    return {
      title: {
        text: '知识图谱',
        left: 'center',
        textStyle: { fontSize: 16, fontWeight: 600 },
      },
      tooltip: {
        formatter: (params) => {
          if (params.dataType === 'node') {
            const n = params.data;
            return `<strong>${n.name}</strong><br/>掌握度: ${n.mastery !== undefined ? `${n.mastery}%` : '未知'}<br/>${n.value || ''}`;
          }
          if (params.dataType === 'edge') {
            return `${params.data.source} → ${params.data.target}`;
          }
          return '';
        },
      },
      series: [
        {
          type: 'graph',
          layout: 'force',
          force: {
            repulsion: 300,
            edgeLength: [100, 300],
            gravity: 0.1,
            friction: 0.1,
          },
          roam: true,
          draggable: true,
          data: graphData.nodes,
          edges: graphData.edges,
          categories: graphData.categories,
          label: {
            show: true,
            position: 'bottom',
            fontSize: 12,
          },
          edgeSymbol: ['none', 'arrow'],
          edgeSymbolSize: [0, 8],
          lineStyle: {
            color: 'source',
            curveness: 0.2,
            width: 1.5,
            opacity: 0.6,
          },
          emphasis: {
            focus: 'adjacency',
            lineStyle: {
              width: 3,
            },
          },
          zoom: 0.8,
        },
      ],
    };
  };

  return (
    <div>
      <PageHeader title="知识图谱" subtitle="Visualize knowledge structure and mastery" />

      <Card>
        <div style={{ marginBottom: 16 }}>
          <Text style={{ marginRight: 12 }}>选择课程：</Text>
          <Select
            placeholder="请选择课程"
            value={selectedCourseId}
            onChange={setSelectedCourseId}
            style={{ width: 300 }}
            allowClear
          >
            {courses.map((c) => (
              <Select.Option key={c.courseId} value={c.courseId}>
                {c.courseName}
              </Select.Option>
            ))}
          </Select>
        </div>

        <div style={{ marginBottom: 12, display: 'flex', gap: 16, flexWrap: 'wrap' }}>
          <span><Tag color="#52c41a">● 已掌握 (≥80%)</Tag></span>
          <span><Tag color="#faad14">● 需巩固 (50%-79%)</Tag></span>
          <span><Tag color="#ff4d4f">● 待加强 (&lt;50%)</Tag></span>
        </div>

        {loading && (
          <div style={{ display: 'flex', justifyContent: 'center', padding: 120 }}>
            <Spin size="large" tip="加载知识图谱..." />
          </div>
        )}

        {!loading && error && (
          <div style={{ display: 'flex', justifyContent: 'center', padding: 80 }}>
            <Empty description={error} />
          </div>
        )}

        {!loading && !error && !graphData && selectedCourseId && (
          <div style={{ display: 'flex', justifyContent: 'center', padding: 80 }}>
            <Empty description="该课程暂无知识图谱数据" />
          </div>
        )}

        {!loading && graphData && (
          <ReactEChartsCore
            ref={chartRef}
            option={getOption()}
            style={{ height: 600, width: '100%' }}
            notMerge
            opts={{ renderer: 'canvas' }}
          />
        )}

        {!loading && !selectedCourseId && (
          <div style={{ display: 'flex', justifyContent: 'center', padding: 80 }}>
            <Empty description="请先选择课程" />
          </div>
        )}
      </Card>
    </div>
  );
}
