import React, { useState, useEffect, useCallback } from 'react';
import {
  Row, Col, Table, Card, Input, Select, Button, Modal, Tag, message,
  Popconfirm, Space, Tooltip, Empty, Typography,
} from 'antd';
import {
  BookOutlined, AppstoreOutlined, HddOutlined, UserOutlined,
  SearchOutlined, FileOutlined, EyeOutlined, DownloadOutlined,
  DeleteOutlined, CloseOutlined,
} from '@ant-design/icons';
import resourceApi from '../../api/resourceApi';
import monitorApi from '../../api/monitorApi';

const { Text, Paragraph } = Typography;
const { Option } = Select;

const TYPE_TAG_COLORS = {
  knowledge: 'blue',
  exam: 'orange',
  lesson_plan: 'green',
};

const TYPE_LABELS = {
  knowledge: '知识库',
  exam: '考试试卷',
  lesson_plan: '教案',
};

const SUBJECT_COLORS = ['#1677ff', '#fa8c16', '#52c41a', '#722ed1', '#13c2c2'];

function formatFileSize(bytes) {
  if (!bytes && bytes !== 0) return '-';
  if (bytes === 0) return '0 B';
  const units = ['B', 'KB', 'MB', 'GB', 'TB'];
  let i = 0;
  let size = bytes;
  while (size >= 1024 && i < units.length - 1) {
    size /= 1024;
    i++;
  }
  return `${size.toFixed(i === 0 ? 0 : 1)} ${units[i]}`;
}

function formatStorage(bytes) {
  if (!bytes && bytes !== 0) return '-';
  const mb = bytes / (1024 * 1024);
  if (mb < 1024) return `${mb.toFixed(1)} MB`;
  return `${(mb / 1024).toFixed(2)} GB`;
}

export default function ResourceManagement() {
  // ── Data state ──
  const [stats, setStats] = useState(null);
  const [subjects, setSubjects] = useState([]);
  const [resources, setResources] = useState([]);
  const [loading, setLoading] = useState(false);
  const [statsLoading, setStatsLoading] = useState(false);

  // ── Selection & Filters ──
  const [selectedSubject, setSelectedSubject] = useState(null);
  const [keyword, setKeyword] = useState('');
  const [typeFilter, setTypeFilter] = useState(undefined);
  const [subjectFilter, setSubjectFilter] = useState(undefined);

  // ── Pagination ──
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);
  const [totalElements, setTotalElements] = useState(0);

  // ── Preview modal ──
  const [previewVisible, setPreviewVisible] = useState(false);
  const [previewData, setPreviewData] = useState(null);

  // ── Fetch dashboard stats ──
  const fetchStats = useCallback(async () => {
    setStatsLoading(true);
    try {
      const res = await monitorApi.getAdminDashboard();
      setStats(res.data || res);
    } catch {
      // handled by interceptor
    } finally {
      setStatsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchStats();
  }, [fetchStats]);

  // ── Fetch subject categories ──
  const fetchSubjects = useCallback(async () => {
    try {
      const res = await resourceApi.getCategories();
      const cats = res.data || res || [];
      setSubjects(cats);
    } catch {
      // handled by interceptor
    }
  }, []);

  useEffect(() => {
    fetchSubjects();
  }, [fetchSubjects]);

  // ── Fetch resources ──
  const fetchResources = useCallback(async () => {
    setLoading(true);
    try {
      const params = {
        page,
        size: pageSize,
        ...(keyword && { keyword }),
        ...(typeFilter && { type: typeFilter }),
        ...(selectedSubject && { subjectId: selectedSubject }),
      };
      const res = await resourceApi.getResources(params);
      const d = res.data || res;
      setResources(d.content || []);
      setTotalElements(d.totalElements || 0);
    } catch {
      // handled by interceptor
    } finally {
      setLoading(false);
    }
  }, [page, pageSize, keyword, typeFilter, selectedSubject]);

  useEffect(() => {
    fetchResources();
  }, [fetchResources]);

  // When subject card is clicked
  const handleSubjectClick = (subjectId) => {
    setSelectedSubject(subjectId);
    setPage(1);
  };

  // When subject filter in search bar changes
  const handleSubjectFilterChange = (value) => {
    setSubjectFilter(value);
    setSelectedSubject(value);
    setPage(1);
  };

  // Search
  const handleSearch = () => {
    setPage(1);
  };

  // Reset filters
  const handleReset = () => {
    setKeyword('');
    setTypeFilter(undefined);
    setSubjectFilter(undefined);
    setSelectedSubject(null);
    setPage(1);
  };

  // ── Table pagination ──
  const handleTableChange = (pag) => {
    setPage(pag.current);
    setPageSize(pag.pageSize);
  };

  // ── Delete ──
  const handleDelete = async (id) => {
    try {
      await resourceApi.deleteResource(id);
      message.success('资源已删除');
      fetchResources();
      fetchStats();
      fetchSubjects();
    } catch {
      // interceptor handles
    }
  };

  // ── Preview ──
  const showPreview = (record) => {
    setPreviewData(record);
    setPreviewVisible(true);
  };

  // ── Export (placeholder) ──
  const handleExport = (record) => {
    message.success(`正在导出: ${record.name}`);
  };

  // ── Resource Table Columns ──
  const columns = [
    {
      title: '资源名称',
      dataIndex: 'name',
      key: 'name',
      width: 200,
      ellipsis: true,
      render: (text) => (
        <Space>
          <FileOutlined style={{ color: '#1677ff' }} />
          <Text ellipsis={{ tooltip: text }} style={{ maxWidth: 160 }}>
            {text}
          </Text>
        </Space>
      ),
    },
    {
      title: '资源类型',
      dataIndex: 'type',
      key: 'type',
      width: 110,
      render: (type) => (
        <Tag color={TYPE_TAG_COLORS[type] || 'default'}>
          {TYPE_LABELS[type] || type || '-'}
        </Tag>
      ),
    },
    {
      title: '文件大小',
      dataIndex: 'fileSize',
      key: 'fileSize',
      width: 100,
      render: (size) => formatFileSize(size),
    },
    {
      title: '所属课程',
      dataIndex: 'courseName',
      key: 'courseName',
      width: 130,
      ellipsis: true,
      render: (v) => v || '-',
    },
    {
      title: '上传教师',
      dataIndex: 'teacherName',
      key: 'teacherName',
      width: 100,
      render: (v) => v || '-',
    },
    {
      title: '上传时间',
      dataIndex: 'uploadTime',
      key: 'uploadTime',
      width: 170,
      render: (val) =>
        val
          ? new Date(val).toLocaleString('zh-CN', {
              year: 'numeric', month: '2-digit', day: '2-digit',
              hour: '2-digit', minute: '2-digit',
            })
          : '-',
    },
    {
      title: '资源描述',
      dataIndex: 'description',
      key: 'description',
      width: 180,
      ellipsis: true,
      render: (v) =>
        v ? (
          <Tooltip title={v}>
            <Text
              ellipsis={{ tooltip: v }}
              style={{ maxWidth: 160, color: '#666' }}
            >
              {v}
            </Text>
          </Tooltip>
        ) : (
          <Text type="secondary">-</Text>
        ),
    },
    {
      title: '操作',
      key: 'action',
      width: 200,
      fixed: 'right',
      render: (_, record) => (
        <Space size="small">
          <Button
            type="link"
            size="small"
            icon={<EyeOutlined />}
            onClick={() => showPreview(record)}
          >
            查看
          </Button>
          <Button
            type="link"
            size="small"
            icon={<DownloadOutlined />}
            onClick={() => handleExport(record)}
          >
            导出
          </Button>
          <Popconfirm
            title="确认删除此资源？"
            description="删除后不可恢复，确定要继续吗？"
            onConfirm={() => handleDelete(record.id)}
            okText="确认删除"
            cancelText="取消"
          >
            <Button type="link" size="small" danger icon={<DeleteOutlined />}>
              删除
            </Button>
          </Popconfirm>
        </Space>
      ),
    },
  ];

  // ── Stats data ──
  const s = stats || {};
  const statCards = [
    {
      label: '总资源数',
      value: s.totalResources ?? '-',
      icon: <BookOutlined />,
      colorClass: 'blue',
    },
    {
      label: '学科数量',
      value: s.subjectCount ?? '-',
      icon: <AppstoreOutlined />,
      colorClass: 'green',
    },
    {
      label: '存储空间',
      value: formatStorage(s.storageUsed),
      icon: <HddOutlined />,
      colorClass: 'orange',
    },
    {
      label: '活跃教师',
      value: s.activeTeachers ?? '-',
      icon: <UserOutlined />,
      colorClass: 'purple',
    },
  ];

  return (
    <div style={{ padding: 24 }}>
      {/* ── Stats Cards Row ── */}
      <Row gutter={[16, 16]}>
        {statCards.map((card, idx) => (
          <Col xs={24} sm={12} lg={6} key={idx}>
            <div className="admin-stat-card">
              <div className={`admin-stat-icon ${card.colorClass}`}>
                {card.icon}
              </div>
              <div className="admin-stat-info">
                <div className="label">{card.label}</div>
                <div className="value">{card.value}</div>
              </div>
            </div>
          </Col>
        ))}
      </Row>

      {/* ── Search & Filter Bar ── */}
      <Card size="small" style={{ marginTop: 16, marginBottom: 16 }}>
        <Row gutter={[12, 12]} align="middle">
          <Col xs={24} sm={8} md={6}>
            <Input.Search
              placeholder="搜索资源..."
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
              onSearch={handleSearch}
              allowClear
            />
          </Col>
          <Col xs={12} sm={6} md={4}>
            <Select
              placeholder="选择学科"
              value={subjectFilter}
              onChange={handleSubjectFilterChange}
              allowClear
              style={{ width: '100%' }}
            >
              {subjects.map((subj) => (
                <Option key={subj.id} value={subj.id}>
                  {subj.name}
                </Option>
              ))}
            </Select>
          </Col>
          <Col xs={12} sm={6} md={4}>
            <Select
              placeholder="资源类型"
              value={typeFilter}
              onChange={(val) => setTypeFilter(val)}
              allowClear
              style={{ width: '100%' }}
            >
              <Option value="knowledge">知识库</Option>
              <Option value="exam">考试试卷</Option>
              <Option value="lesson_plan">教案</Option>
            </Select>
          </Col>
          <Col>
            <Space>
              <Button type="primary" icon={<SearchOutlined />} onClick={handleSearch}>
                搜索
              </Button>
              <Button onClick={handleReset}>重置</Button>
            </Space>
          </Col>
        </Row>
      </Card>

      {/* ── Subject Cards Grid ── */}
      <div style={{ marginBottom: 16 }}>
        <Row gutter={[12, 12]}>
          {subjects.length === 0 ? (
            <Col span={24}>
              <Empty description="暂无学科数据" />
            </Col>
          ) : (
            subjects.map((subj, idx) => {
              const borderColor = SUBJECT_COLORS[idx % SUBJECT_COLORS.length];
              const isActive = selectedSubject === subj.id;
              return (
                <Col xs={24} sm={12} md={8} lg={6} key={subj.id}>
                  <Card
                    hoverable
                    onClick={() => handleSubjectClick(subj.id)}
                    style={{
                      borderTop: `3px solid ${borderColor}`,
                      cursor: 'pointer',
                      height: '100%',
                      ...(isActive
                        ? {
                            boxShadow: `0 0 0 2px ${borderColor}40`,
                            borderColor,
                          }
                        : {}),
                    }}
                    bodyStyle={{ padding: '16px 20px' }}
                  >
                    <Row justify="space-between" align="middle">
                      <Text strong style={{ fontSize: 15 }}>
                        {subj.name}
                      </Text>
                      <Text
                        style={{
                          fontSize: 24,
                          fontWeight: 700,
                          color: borderColor,
                          lineHeight: 1,
                        }}
                      >
                        {subj.resourceCount ?? 0}
                      </Text>
                    </Row>
                    <Row
                      justify="space-between"
                      style={{ marginTop: 12 }}
                    >
                      <Text type="secondary" style={{ fontSize: 13 }}>
                        <HddOutlined style={{ marginRight: 4 }} />
                        {formatStorage(subj.storageSize)}
                      </Text>
                      <Text type="secondary" style={{ fontSize: 13 }}>
                        <UserOutlined style={{ marginRight: 4 }} />
                        {subj.teacherCount ?? 0} 位教师
                      </Text>
                    </Row>
                  </Card>
                </Col>
              );
            })
          )}
        </Row>
      </div>

      {/* ── Resource Detail Table ── */}
      {selectedSubject && (
        <Card
          title={
            <Space>
              <FileOutlined />
              <span>
                资源详情
                {selectedSubject && (
                  <Text style={{ fontSize: 13, marginLeft: 8 }} type="secondary">
                    — {subjects.find((s) => s.id === selectedSubject)?.name || ''}
                  </Text>
                )}
              </span>
            </Space>
          }
          bodyStyle={{ padding: 0 }}
        >
          <Table
            columns={columns}
            dataSource={resources}
            rowKey="id"
            loading={loading}
            pagination={{
              current: page,
              pageSize,
              total: totalElements,
              showSizeChanger: true,
              showTotal: (total) => `共 ${total} 条资源`,
            }}
            onChange={handleTableChange}
            scroll={{ x: 1100 }}
            locale={{
              emptyText: (
                <Empty description="暂无资源数据" />
              ),
            }}
          />
        </Card>
      )}

      {!selectedSubject && (
        <Card bodyStyle={{ padding: '40px 0' }}>
          <Empty description="请在上方选择一个学科查看资源详情" />
        </Card>
      )}

      {/* ── Resource Preview Modal ── */}
      <Modal
        title={
          <Space>
            <FileOutlined />
            <span>资源预览</span>
          </Space>
        }
        open={previewVisible}
        onCancel={() => setPreviewVisible(false)}
        footer={
          <Button onClick={() => setPreviewVisible(false)} icon={<CloseOutlined />}>
            关闭
          </Button>
        }
        width={640}
        destroyOnClose
      >
        {previewData ? (
          <div>
            {/* Basic info */}
            <div style={{ marginBottom: 20 }}>
              <Row gutter={[16, 12]}>
                <Col span={12}>
                  <Text type="secondary" style={{ fontSize: 12 }}>
                    资源名称
                  </Text>
                  <div>
                    <Text strong>{previewData.name}</Text>
                  </div>
                </Col>
                <Col span={6}>
                  <Text type="secondary" style={{ fontSize: 12 }}>
                    资源类型
                  </Text>
                  <div style={{ marginTop: 4 }}>
                    <Tag color={TYPE_TAG_COLORS[previewData.type] || 'default'}>
                      {TYPE_LABELS[previewData.type] || previewData.type || '-'}
                    </Tag>
                  </div>
                </Col>
                <Col span={6}>
                  <Text type="secondary" style={{ fontSize: 12 }}>
                    文件大小
                  </Text>
                  <div>
                    <Text>{formatFileSize(previewData.fileSize)}</Text>
                  </div>
                </Col>
                <Col span={8}>
                  <Text type="secondary" style={{ fontSize: 12 }}>
                    所属课程
                  </Text>
                  <div>
                    <Text>{previewData.courseName || '-'}</Text>
                  </div>
                </Col>
                <Col span={8}>
                  <Text type="secondary" style={{ fontSize: 12 }}>
                    上传教师
                  </Text>
                  <div>
                    <Text>{previewData.teacherName || '-'}</Text>
                  </div>
                </Col>
                <Col span={8}>
                  <Text type="secondary" style={{ fontSize: 12 }}>
                    上传时间
                  </Text>
                  <div>
                    <Text>
                      {previewData.uploadTime
                        ? new Date(previewData.uploadTime).toLocaleString('zh-CN')
                        : '-'}
                    </Text>
                  </div>
                </Col>
                {previewData.description && (
                  <Col span={24}>
                    <Text type="secondary" style={{ fontSize: 12 }}>
                      资源描述
                    </Text>
                    <Paragraph
                      style={{ margin: '4px 0 0', color: '#333' }}
                      ellipsis={{ rows: 3, expandable: true }}
                    >
                      {previewData.description}
                    </Paragraph>
                  </Col>
                )}
              </Row>
            </div>

            {/* For exam papers: show questions list */}
            {previewData.type === 'exam' &&
              previewData.questions &&
              previewData.questions.length > 0 && (
                <div>
                  <div
                    style={{
                      fontSize: 14,
                      fontWeight: 600,
                      marginBottom: 12,
                      paddingBottom: 8,
                      borderBottom: '1px solid #f0f0f0',
                    }}
                  >
                    试卷题目
                  </div>
                  {previewData.questions.map((q, i) => (
                    <div
                      key={q.id || i}
                      style={{
                        padding: '10px 12px',
                        marginBottom: 8,
                        background: '#fafafa',
                        borderRadius: 6,
                        border: '1px solid #f0f0f0',
                      }}
                    >
                      <Row justify="space-between" align="top">
                        <Col flex="auto">
                          <Text style={{ fontSize: 13 }}>
                            <Text strong style={{ marginRight: 8 }}>
                              {i + 1}.
                            </Text>
                            {q.content || q.title || `题目 ${i + 1}`}
                          </Text>
                        </Col>
                        {q.score !== undefined && (
                          <Col flex="none">
                            <Tag color="blue">{q.score} 分</Tag>
                          </Col>
                        )}
                      </Row>
                      {q.type && (
                        <div style={{ marginTop: 4 }}>
                          <Text type="secondary" style={{ fontSize: 12 }}>
                            {q.type === 'single' && '单选题'}
                            {q.type === 'multiple' && '多选题'}
                            {q.type === 'judge' && '判断题'}
                            {q.type === 'fill' && '填空题'}
                            {q.type === 'essay' && '简答题'}
                          </Text>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}

            {/* No questions for non-exam or empty exam */}
            {previewData.type !== 'exam' && (
              <div
                style={{
                  padding: 24,
                  textAlign: 'center',
                  background: '#fafafa',
                  borderRadius: 8,
                  border: '1px dashed #d9d9d9',
                }}
              >
                <FileOutlined
                  style={{ fontSize: 32, color: '#bbb', marginBottom: 8 }}
                />
                <div>
                  <Text type="secondary">预览功能仅支持考试试卷类型的题目查看</Text>
                </div>
              </div>
            )}
          </div>
        ) : (
          <Empty description="暂无数据" />
        )}
      </Modal>
    </div>
  );
}
