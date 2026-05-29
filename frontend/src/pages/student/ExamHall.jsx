import React, { useState, useEffect, useCallback } from 'react';
import { Card, Table, Tag, Button, Select, Space, Typography, Progress } from 'antd';
import {
  PlayCircleOutlined, ClockCircleOutlined, CheckCircleOutlined,
  FileTextOutlined,
} from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import userApi from '../../api/userApi';
import Loading from '../../components/common/Loading';
import EmptyState from '../../components/common/EmptyState';
import PageHeader from '../../components/common/PageHeader';
import { formatDate, formatDuration, getRemainingTime, formatSeconds } from '../../utils/date';

const { Text } = Typography;

const STATUS_MAP = {
  UPCOMING: { label: '未开始', color: 'default', icon: <ClockCircleOutlined /> },
  IN_PROGRESS: { label: '进行中', color: 'processing', icon: <PlayCircleOutlined /> },
  COMPLETED: { label: '已提交', color: 'success', icon: <CheckCircleOutlined /> },
  GRADED: { label: '已批改', color: 'purple', icon: <CheckCircleOutlined /> },
};

export default function ExamHall() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [exams, setExams] = useState([]);
  const [filter, setFilter] = useState('all');

  const fetchExams = useCallback(async () => {
    if (!user?.userId) return;
    setLoading(true);
    try {
      const params = {};
      if (filter !== 'all') params.status = filter;
      const res = await userApi.getStudentExams(user.userId, params);
      setExams(Array.isArray(res.data) ? res.data : []);
    } catch {
      // handled by interceptor
    } finally {
      setLoading(false);
    }
  }, [user?.userId, filter]);

  useEffect(() => {
    fetchExams();
  }, [fetchExams]);

  const columns = [
    {
      title: '考试名称', dataIndex: 'examName', key: 'examName',
      render: (text, record) => (
        <a onClick={() => navigate(`/student/exams/${record.examId}`)}>
          <Space>
            <FileTextOutlined />
            {text || record.title || '未命名考试'}
          </Space>
        </a>
      ),
    },
    {
      title: '课程', dataIndex: 'courseName', key: 'courseName',
      width: 150, ellipsis: true,
    },
    {
      title: '状态', dataIndex: 'status', key: 'status', width: 100,
      render: (status) => {
        const cfg = STATUS_MAP[status] || { label: status || '未知', color: 'default' };
        return <Tag icon={cfg.icon} color={cfg.color}>{cfg.label}</Tag>;
      },
    },
    {
      title: '开始时间', dataIndex: 'startTime', key: 'startTime', width: 160,
      render: (v) => formatDate(v),
    },
    {
      title: '结束时间', dataIndex: 'endTime', key: 'endTime', width: 160,
      render: (v) => formatDate(v),
    },
    {
      title: '时长', dataIndex: 'duration', key: 'duration', width: 80,
      render: (v) => formatDuration(v),
    },
    {
      title: '得分', key: 'score', width: 80, align: 'center',
      render: (_, record) => {
        if (record.status === 'GRADED' && record.score !== undefined) {
          return (
            <Space>
              <Text strong style={{ color: record.score >= 60 ? '#52c41a' : '#ff4d4f' }}>
                {record.score}
              </Text>
              {record.totalScore && <Text type="secondary">/{record.totalScore}</Text>}
            </Space>
          );
        }
        if (record.status === 'COMPLETED') return <Tag>批改中</Tag>;
        return '-';
      },
    },
    {
      title: '操作', key: 'action', width: 120,
      render: (_, record) => {
        if (record.status === 'IN_PROGRESS') {
          return (
            <Button
              type="primary"
              size="small"
              icon={<PlayCircleOutlined />}
              onClick={() => navigate(`/student/exams/${record.examId}/take`)}
            >
              开始考试
            </Button>
          );
        }
        if (record.status === 'UPCOMING') {
          return <Tag>等待开始</Tag>;
        }
        if (record.status === 'GRADED') {
          return (
            <Button
              size="small"
              onClick={() => navigate(`/student/grades/${record.examId}`)}
            >
              查看详情
            </Button>
          );
        }
        return '-';
      },
    },
  ];

  return (
    <div>
      <PageHeader
        title="考试中心"
        subtitle="View and take exams"
        extra={
          <Select
            value={filter}
            onChange={setFilter}
            style={{ width: 140 }}
          >
            <Select.Option value="all">全部考试</Select.Option>
            <Select.Option value="UPCOMING">未开始</Select.Option>
            <Select.Option value="IN_PROGRESS">进行中</Select.Option>
            <Select.Option value="COMPLETED">已提交</Select.Option>
            <Select.Option value="GRADED">已批改</Select.Option>
          </Select>
        }
      />

      <Card>
        <Table
          dataSource={exams}
          columns={columns}
          rowKey="examId"
          loading={loading}
          pagination={{
            pageSize: 10,
            showSizeChanger: true,
            showTotal: (total) => `共 ${total} 场考试`,
          }}
          locale={{ emptyText: <EmptyState description="暂无考试" /> }}
        />
      </Card>
    </div>
  );
}
