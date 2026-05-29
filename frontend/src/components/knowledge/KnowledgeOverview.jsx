import React, { useMemo } from 'react';
import { Card, Typography, Tag, Space, Empty, Input, Collapse, List } from 'antd';
import { BookOutlined, BulbOutlined, SearchOutlined } from '@ant-design/icons';
import EmptyState from '../common/EmptyState';

const { Title, Paragraph, Text } = Typography;

export default function KnowledgeOverview({
  overview,
  loading = false,
  searchable = true,
  emptyDescription = '知识库尚未构建',
}) {
  const [keyword, setKeyword] = React.useState('');

  const filteredModules = useMemo(() => {
    if (!overview?.modules) return [];
    const kw = keyword.trim().toLowerCase();
    if (!kw) return overview.modules;

    return overview.modules
      .map((mod) => {
        const moduleMatch = mod.name?.toLowerCase().includes(kw)
          || mod.description?.toLowerCase().includes(kw);
        const points = (mod.knowledgePoints || []).filter(
          (p) => {
            const text = typeof p === 'string' ? p : (p?.content || p?.knowledgePoint || '');
            return moduleMatch || text.toLowerCase().includes(kw);
          },
        );
        if (moduleMatch || points.length > 0) {
          return { ...mod, knowledgePoints: moduleMatch ? mod.knowledgePoints : points };
        }
        return null;
      })
      .filter(Boolean);
  }, [overview, keyword]);

  if (loading) {
    return <Card loading />;
  }

  if (!overview) {
    return <EmptyState description={emptyDescription} />;
  }

  const totalPoints = overview.knowledgePointCount
    ?? overview.modules?.reduce((s, m) => s + (m.knowledgePoints?.length || 0), 0)
    ?? 0;

  return (
    <div>
      <Card style={{ marginBottom: 16 }}>
        <Space direction="vertical" size="middle" style={{ width: '100%' }}>
          <div>
            <Title level={5} style={{ marginBottom: 8 }}>
              <BookOutlined style={{ marginRight: 8 }} />
              课程整体介绍
            </Title>
            <Paragraph style={{ marginBottom: 0, fontSize: 15, lineHeight: 1.8 }}>
              {overview.overview || '暂无介绍'}
            </Paragraph>
          </div>
          <Space wrap>
            <Tag color="blue">{overview.modules?.length || 0} 个知识模块</Tag>
            <Tag color="green">{totalPoints} 个知识点</Tag>
            {overview.sourceDocuments?.length > 0 && (
              <Tag>基于 {overview.sourceDocuments.length} 份资料生成</Tag>
            )}
          </Space>
        </Space>
      </Card>

      {searchable && (
        <Input
          placeholder="搜索知识模块或知识点..."
          prefix={<SearchOutlined />}
          value={keyword}
          onChange={(e) => setKeyword(e.target.value)}
          allowClear
          style={{ marginBottom: 16, maxWidth: 360 }}
        />
      )}

      {filteredModules.length === 0 ? (
        <Empty description="未找到匹配的知识点" />
      ) : (
        <Collapse
          defaultActiveKey={filteredModules.map((_, i) => String(i))}
          items={filteredModules.map((mod, idx) => ({
            key: String(idx),
            label: (
              <Space>
                <BulbOutlined style={{ color: '#1677ff' }} />
                <Text strong>{mod.name}</Text>
                <Tag>{mod.knowledgePoints?.length || 0} 个知识点</Tag>
              </Space>
            ),
            children: (
              <div>
                {mod.description && (
                  <Paragraph type="secondary" style={{ marginBottom: 12 }}>
                    {mod.description}
                  </Paragraph>
                )}
                <List
                  size="small"
                  dataSource={mod.knowledgePoints || []}
                  renderItem={(point, i) => (
                    <List.Item style={{ padding: '6px 0', border: 'none' }}>
                      <Text>
                        <Tag color="processing" style={{ marginRight: 8 }}>{i + 1}</Tag>
                        {typeof point === 'string' ? point : (point?.content || point?.knowledgePoint || '')}
                      </Text>
                    </List.Item>
                  )}
                />
              </div>
            ),
          }))}
        />
      )}
    </div>
  );
}
