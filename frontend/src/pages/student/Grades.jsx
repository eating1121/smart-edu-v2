import React, { useState, useEffect, useCallback } from 'react';
import { Card, Table, Tag, Button, Select, Space, Typography, Progress, Row, Col, Statistic } from 'antd';
import { EyeOutlined, TrophyOutlined, FileTextOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import examApi from '../../api/examApi';
import Loading from '../../components/common/Loading';
import EmptyState from '../../components/common/EmptyState';
import PageHeader from '../../components/common/PageHeader';
import { formatDate } from '../../utils/date';

const { Text } = Typography;

export default function Grades() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [grades, setGrades] = useState([]);
  const [stats, setStats] = useState(null);

  const fetchGrades = useCallback(async () => {
    if (!user?.userId) return;
    setLoading(true);
    try {
      const res = await examApi.getStudentGrades(user.userId);
      const data = Array.isArray(res.data) ? res.data : [];
      setGrades(data);

      // Calculate stats
      const gradedExams = data.filter((g) => g.score !== undefined && g.score !== null);
      if (gradedExams.length > 0) {
        const totalScore = gradedExams.reduce((sum, g) => sum + (g.score || 0), 0);
        const avgScore = Math.round((totalScore / gradedExams.length) * 10) / 10;
        const maxScore = Math.max(...gradedExams.map((g) => g.score || 0));
        const minScore = Math.min(...gradedExams.map((g) => g.score || 0));
        setStats({ avgScore, maxScore, minScore, total: gradedExams.length });
      } else {
        setStats(null);
      }
    } catch {
      // handled by interceptor
    } finally {
      setLoading(false);
    }
  }, [user?.userId]);

  useEffect(() => {
    fetchGrades();
  }, [fetchGrades]);

  const columns = [
    {
      title: '考试名称', dataIndex: 'examName', key: 'examName',
      render: (text, record) => (
        <Space>
          <FileTextOutlined />
          <a onClick={() => navigate(`/student/grades/${record.examId}`)}>
            {text || record.title || '未命名考试'}
          </a>
        </Space>
      ),
    },
    {
      title: '课程', dataIndex: 'courseName', key: 'courseName',
      width: 150, ellipsis: true,
    },
    {
      title: '得分', dataIndex: 'score', key: 'score', width: 100, align: 'center',
      render: (score, record) => {
        if (score === undefined || score === null) return <Tag>批改中</Tag>;
        const pct = record.totalScore ? Math.round((score / record.totalScore) * 100) : 0;
        return (
          <Space>
            <Text strong style={{ fontSize: 16, color: pct >= 60 ? '#52c41a' : '#ff4d4f' }}>
              {score}
            </Text>
            {record.totalScore && <Text type="secondary">/{record.totalScore}</Text>}
          </Space>
        );
      },
    },
    {
      title: '正确率', dataIndex: 'score', key: 'percent', width: 150,
      render: (score, record) => {
        if (score === undefined || score === null) return '-';
        const pct = record.totalScore ? Math.round((score / record.totalScore) * 100) : 0;
        return (
          <Progress
            percent={pct}
            size="small"
            strokeColor={pct >= 80 ? '#52c41a' : pct >= 60 ? '#faad14' : '#ff4d4f'}
            format={() => `${pct}%`}
          />
        );
      },
    },
    {
      title: '提交时间', dataIndex: 'submittedAt', key: 'submittedAt', width: 160,
      render: (v) => formatDate(v),
    },
    {
      title: '批改时间', dataIndex: 'gradedAt', key: 'gradedAt', width: 160,
      render: (v) => v ? formatDate(v) : '-',
    },
    {
      title: '操作', key: 'action', width: 100,
      render: (_, record) => (
        <Button
          type="primary"
          size="small"
          icon={<EyeOutlined />}
          onClick={() => navigate(`/student/grades/${record.examId}`)}
        >
          详情
        </Button>
      ),
    },
  ];

  return (
    <div>
      <PageHeader title="成绩中心" subtitle="View your exam results and performance" />

      {/* Stats Overview */}
      {stats && (
        <Row gutter={16} style={{ marginBottom: 16 }}>
          <Col xs={12} sm={6}>
            <Card>
              <Statistic title="已批改考试" value={stats.total} prefix={<FileTextOutlined />} />
            </Card>
          </Col>
          <Col xs={12} sm={6}>
            <Card>
              <Statistic
                title="平均分"
                value={stats.avgScore}
                suffix="分"
                valueStyle={{ color: stats.avgScore >= 80 ? '#52c41a' : stats.avgScore >= 60 ? '#faad14' : '#ff4d4f' }}
              />
            </Card>
          </Col>
          <Col xs={12} sm={6}>
            <Card>
              <Statistic title="最高分" value={stats.maxScore} suffix="分" valueStyle={{ color: '#52c41a' }} />
            </Card>
          </Col>
          <Col xs={12} sm={6}>
            <Card>
              <Statistic title="最低分" value={stats.minScore} suffix="分" valueStyle={{ color: '#ff4d4f' }} />
            </Card>
          </Col>
        </Row>
      )}

      <Card>
        <Table
          dataSource={grades}
          columns={columns}
          rowKey={(r) => r.examId || r.id}
          loading={loading}
          pagination={{
            pageSize: 10,
            showSizeChanger: true,
            showTotal: (total) => `共 ${total} 场考试`,
          }}
          locale={{ emptyText: <EmptyState description="暂无成绩数据" /> }}
        />
      </Card>
    </div>
  );
}
