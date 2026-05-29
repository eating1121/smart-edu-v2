import React from 'react';
import { Card, Table, Tag, Space, Typography } from 'antd';
import { FormOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import PageHeader from '../../components/common/PageHeader';
import EmptyState from '../../components/common/EmptyState';

const { Text } = Typography;

const PLACEHOLDER_EXAMS = [];

export default function ExamManagement() {
  const navigate = useNavigate();
  const columns = [
    { title: '测评名称', dataIndex: 'name', key: 'name' },
    { title: '所属课程', dataIndex: 'courseName', key: 'courseName' },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      render: (status) => {
        const map = {
          DRAFT: { color: 'default', text: '草稿' },
          PUBLISHED: { color: 'success', text: '已发布' },
          CLOSED: { color: 'warning', text: '已结束' },
        };
        const info = map[status] || { color: 'default', text: status || '未知' };
        return <Tag color={info.color}>{info.text}</Tag>;
      },
    },
    { title: '创建时间', dataIndex: 'createdAt', key: 'createdAt' },
  ];

  return (
    <div>
      <PageHeader
        title="测评管理"
        subtitle="查看、编辑与发布已生成的测评试卷"
      />
      <Card>
        {PLACEHOLDER_EXAMS.length === 0 ? (
          <EmptyState
            description="暂无测评记录，请先在「生成测评」中创建试卷"
            actionText="去生成测评"
            onAction={() => navigate('/teacher/exams')}
          />
        ) : (
          <Table
            rowKey="id"
            columns={columns}
            dataSource={PLACEHOLDER_EXAMS}
            pagination={{ pageSize: 10, showTotal: (t) => `共 ${t} 条` }}
          />
        )}
        <div style={{ marginTop: 16 }}>
          <Space>
            <FormOutlined style={{ color: '#1677ff' }} />
            <Text type="secondary">此页面为测评管理占位页，后续将接入试卷列表、编辑与发布功能。</Text>
          </Space>
        </div>
      </Card>
    </div>
  );
}
