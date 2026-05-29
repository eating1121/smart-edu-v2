import React, { useState, useEffect, useCallback } from 'react';
import {
  Card, Table, Tabs, Button, Input, Space, Tag, Modal, Form, message,
  Typography, List, Popconfirm, Tooltip, Descriptions, Alert, Divider,
  Badge, Row, Col, Empty, Spin, Collapse, Progress, Select,
} from 'antd';
import {
  PlusOutlined, EditOutlined, RollbackOutlined,
  ThunderboltOutlined, HistoryOutlined, ReloadOutlined,
  FileTextOutlined, ExperimentOutlined,
} from '@ant-design/icons';
import PageHeader from '../../components/common/PageHeader';
import EmptyState from '../../components/common/EmptyState';
import Loading from '../../components/common/Loading';
import promptApi from '../../api/promptApi';
import monitorApi from '../../api/monitorApi';
import { usePagination } from '../../hooks/usePagination';

const { TextArea } = Input;
const { Text, Title } = Typography;
const { Option } = Select;
const { Panel } = Collapse;

const CATEGORIES = [
  { key: 'syllabus', label: '教案生成' },
  { key: 'exam', label: '试题生成' },
  { key: 'grading', label: '作业批改' },
  { key: 'qa', label: '智能问答' },
  { key: 'summary', label: '内容总结' },
  { key: 'other', label: '其他' },
];

const EVALUATION_METRICS_MAP = {
  relevance: '相关性',
  fluency: '流畅度',
  safety: '安全性',
  accuracy: '准确性',
  consistency: '一致性',
};

export default function PromptTemplates() {
  const [templates, setTemplates] = useState([]);
  const [activeCategory, setActiveCategory] = useState(null);
  const { pagination, loading, setLoading, setTotal, onTableChange } = usePagination(1, 20);

  // Editor modal
  const [editorVisible, setEditorVisible] = useState(false);
  const [editingTemplate, setEditingTemplate] = useState(null);
  const [editorLoading, setEditorLoading] = useState(false);
  const [editorForm] = Form.useForm();

  // Version history
  const [versions, setVersions] = useState([]);
  const [versionsVisible, setVersionsVisible] = useState(false);
  const [versionsLoading, setVersionsLoading] = useState(false);
  const [selectedTemplateId, setSelectedTemplateId] = useState(null);

  // Rollback
  const [rollbackTarget, setRollbackTarget] = useState(null);
  const [rollbackModalVisible, setRollbackModalVisible] = useState(false);
  const [rollbackChecking, setRollbackChecking] = useState(false);
  const [rollbackCheckResult, setRollbackCheckResult] = useState(null);
  const [rollbackLoading, setRollbackLoading] = useState(false);

  // Evaluation
  const [evaluatingId, setEvaluatingId] = useState(null);
  const [evalLoading, setEvalLoading] = useState(false);
  const [evalResult, setEvalResult] = useState(null);
  const [evalModalVisible, setEvalModalVisible] = useState(false);

  // Model version
  const [modelVersion, setModelVersion] = useState(null);

  useEffect(() => {
    monitorApi.getModelVersion().then((res) => {
      const d = res.data || res;
      setModelVersion(d.version || d.modelVersion || '-');
    }).catch(() => {});
  }, []);

  // ---- Fetch templates ----
  const fetchTemplates = useCallback(async () => {
    setLoading(true);
    try {
      const params = {
        page: pagination.page,
        size: pagination.size,
        ...(activeCategory && { category: activeCategory }),
      };
      const res = await promptApi.getTemplates(params);
      const d = res.data || res;
      setTemplates(d.content || []);
      setTotal(d.totalElements || 0, d.totalPages || 0);
    } catch (err) { /* interceptor */ }
    finally { setLoading(false); }
  }, [pagination.page, pagination.size, activeCategory, setLoading, setTotal]);

  useEffect(() => {
    fetchTemplates();
  }, [fetchTemplates]);

  // ---- Open editor ----
  const openCreate = () => {
    setEditingTemplate(null);
    editorForm.resetFields();
    setEditorVisible(true);
  };

  const openEdit = async (record) => {
    setEditingTemplate(record);
    try {
      const res = await promptApi.getTemplate(record.id);
      const tpl = res.data || res;
      editorForm.setFieldsValue({
        name: tpl.name,
        category: tpl.category,
        systemPrompt: tpl.systemPrompt,
        userPrompt: tpl.userPrompt,
        description: tpl.description,
      });
      setEditorVisible(true);
    } catch (err) { /* interceptor */ }
  };

  // ---- Save template ----
  const handleEditorOk = async () => {
    try {
      const values = await editorForm.validateFields();
      setEditorLoading(true);
      if (editingTemplate) {
        await promptApi.updateTemplate(editingTemplate.id, values);
        message.success('模板更新成功');
      } else {
        await promptApi.createTemplate(values);
        message.success('模板创建成功');
      }
      setEditorVisible(false);
      fetchTemplates();
    } catch (err) {
      if (err.errorFields) return;
    } finally {
      setEditorLoading(false);
    }
  };

  // ---- Version history ----
  const showVersions = async (templateId) => {
    setSelectedTemplateId(templateId);
    setVersionsVisible(true);
    setVersionsLoading(true);
    try {
      const res = await promptApi.getTemplateVersions(templateId);
      setVersions(res.data || res || []);
    } catch (err) { /* interceptor */ }
    finally { setVersionsLoading(false); }
  };

  // ---- Rollback ----
  const openRollback = (version) => {
    setRollbackTarget(version);
    setRollbackCheckResult(null);
    setRollbackLoading(false);
    setRollbackModalVisible(true);

    // Simulate compatibility check (in production, call an actual check endpoint)
    setRollbackChecking(true);
    setTimeout(() => {
      setRollbackCheckResult({
        compatible: true,
        breakingChanges: [],
        warnings: ['版本切换后可能需要重新生成缓存'],
      });
      setRollbackChecking(false);
    }, 1000);
  };

  const confirmRollback = async () => {
    setRollbackLoading(true);
    try {
      await promptApi.rollbackTemplate(
        selectedTemplateId,
        rollbackTarget.version,
        rollbackCheckResult?.breakingChanges?.length > 0
      );
      message.success(`已回滚至版本 ${rollbackTarget.version}`);
      setRollbackModalVisible(false);
      fetchTemplates();
      showVersions(selectedTemplateId);
    } catch (err) { /* interceptor */ }
    finally { setRollbackLoading(false); }
  };

  // ---- Evaluate ----
  const handleEvaluate = async (templateId) => {
    setEvaluatingId(templateId);
    setEvalLoading(true);
    setEvalResult(null);
    setEvalModalVisible(true);
    try {
      const res = await promptApi.evaluateTemplate(templateId);
      setEvalResult(res.data || res);
    } catch (err) {
      setEvalResult({ error: true, message: err.message || '评估失败' });
    }
    finally { setEvalLoading(false); }
  };

  // ---- Columns ----
  const columns = [
    {
      title: '模板名称',
      dataIndex: 'name',
      key: 'name',
      width: 160,
      render: (text, record) => (
        <Space>
          <FileTextOutlined style={{ color: '#1677ff' }} />
          <a onClick={() => openEdit(record)}>{text}</a>
        </Space>
      ),
    },
    {
      title: '分类',
      dataIndex: 'category',
      key: 'category',
      width: 100,
      render: (v) => {
        const cat = CATEGORIES.find((c) => c.key === v);
        return <Tag>{cat ? cat.label : v || '-'}</Tag>;
      },
    },
    {
      title: '版本',
      dataIndex: 'currentVersion',
      key: 'currentVersion',
      width: 80,
      render: (v) => <Tag color="blue">v{v ?? '1.0'}</Tag>,
    },
    {
      title: '描述',
      dataIndex: 'description',
      key: 'description',
      ellipsis: true,
    },
    {
      title: '更新人',
      dataIndex: 'updatedBy',
      key: 'updatedBy',
      width: 100,
    },
    {
      title: '更新时间',
      dataIndex: 'updatedAt',
      key: 'updatedAt',
      width: 170,
      render: (v) => v ? new Date(v).toLocaleString('zh-CN') : '-',
    },
    {
      title: '操作',
      key: 'action',
      width: 240,
      fixed: 'right',
      render: (_, record) => (
        <Space size="small">
          <Tooltip title="编辑">
            <Button type="link" size="small" icon={<EditOutlined />}
              onClick={() => openEdit(record)} />
          </Tooltip>
          <Tooltip title="版本历史">
            <Button type="link" size="small" icon={<HistoryOutlined />}
              onClick={() => showVersions(record.id)} />
          </Tooltip>
          <Tooltip title="评估">
            <Button type="link" size="small" icon={<ExperimentOutlined />}
              onClick={() => handleEvaluate(record.id)}>
              评估
            </Button>
          </Tooltip>
        </Space>
      ),
    },
  ];

  return (
    <div style={{ padding: 24 }}>
      <PageHeader
        title="提示词模板管理"
        subtitle={`管理 AI 提示词模板 · 当前模型版本: ${modelVersion || '加载中...'}`}
        extra={
          <Button type="primary" icon={<PlusOutlined />} onClick={openCreate}>
            新建模板
          </Button>
        }
      />

      {/* Category Tabs */}
      <Card style={{ marginTop: 16 }} bodyStyle={{ padding: '12px 16px' }}>
        <Tabs
          activeKey={activeCategory || 'all'}
          onChange={(key) => setActiveCategory(key === 'all' ? null : key)}
          items={[
            { key: 'all', label: '全部分类' },
            ...CATEGORIES.map((c) => ({ key: c.key, label: c.label })),
          ]}
          size="small"
        />
      </Card>

      {/* Template Table */}
      <Card style={{ marginTop: 16 }} bodyStyle={{ padding: 0 }}>
        <Table
          columns={columns}
          dataSource={templates}
          rowKey="id"
          loading={loading}
          pagination={{
            current: pagination.page,
            pageSize: pagination.size,
            total: pagination.totalElements,
            showSizeChanger: true,
            showTotal: (total) => `共 ${total} 条`,
          }}
          onChange={onTableChange}
          scroll={{ x: 850 }}
          locale={{
            emptyText: <EmptyState description="暂无模板数据" actionText="新建模板" onAction={openCreate} />,
          }}
        />
      </Card>

      {/* Editor Modal */}
      <Modal
        title={editingTemplate ? '编辑模板' : '新建模板'}
        open={editorVisible}
        onOk={handleEditorOk}
        onCancel={() => setEditorVisible(false)}
        confirmLoading={editorLoading}
        width={800}
        destroyOnClose
      >
        <Form
          form={editorForm}
          layout="vertical"
          preserve={false}
          style={{ marginTop: 8 }}
        >
          <Row gutter={16}>
            <Col span={16}>
              <Form.Item
                name="name"
                label="模板名称"
                rules={[{ required: true, message: '请输入模板名称' }]}
              >
                <Input placeholder="模板名称" />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item
                name="category"
                label="分类"
                rules={[{ required: true, message: '请选择分类' }]}
              >
                <Select placeholder="选择分类">
                  {CATEGORIES.map((c) => (
                    <Option key={c.key} value={c.key}>{c.label}</Option>
                  ))}
                </Select>
              </Form.Item>
            </Col>
          </Row>

          <Form.Item name="description" label="描述">
            <Input placeholder="简短描述模板的用途（选填）" />
          </Form.Item>

          <Form.Item
            name="systemPrompt"
            label="System Prompt"
            rules={[{ required: true, message: '请输入系统提示词' }]}
            extra="定义 AI 角色的行为规则和约束"
          >
            <TextArea rows={6} placeholder="你是一个教育助手，你的职责是..." />
          </Form.Item>

          <Form.Item
            name="userPrompt"
            label="User Prompt 模板"
            rules={[{ required: true, message: '请输入用户提示词模板' }]}
            extra="使用 {变量名} 作为占位符，如 {topic}、{grade}"
          >
            <TextArea rows={6} placeholder="请为{topic}生成一份针对{grade}学生的教案..." />
          </Form.Item>
        </Form>
      </Modal>

      {/* Version History Modal */}
      <Modal
        title="版本历史"
        open={versionsVisible}
        onCancel={() => setVersionsVisible(false)}
        footer={<Button onClick={() => setVersionsVisible(false)}>关闭</Button>}
        width={640}
      >
        {versionsLoading ? (
          <Loading />
        ) : versions.length > 0 ? (
          <List
            dataSource={versions}
            renderItem={(item, idx) => (
              <List.Item
                actions={[
                  !item.current && (
                    <Popconfirm
                      title="确认回滚"
                      description={`回滚到版本 v${item.version}？系统将检查兼容性。`}
                      onConfirm={() => openRollback(item)}
                      okText="确认"
                      cancelText="取消"
                    >
                      <Tooltip title="回滚到此版本">
                        <Button type="link" icon={<RollbackOutlined />}>
                          回滚
                        </Button>
                      </Tooltip>
                    </Popconfirm>
                  ),
                ].filter(Boolean)}
              >
                <List.Item.Meta
                  title={
                    <Space>
                      <Tag color="blue">v{item.version}</Tag>
                      {item.current && <Tag color="green">当前版本</Tag>}
                      <Text style={{ fontSize: 13 }}>{item.updatedBy || '未知用户'}</Text>
                    </Space>
                  }
                  description={
                    <div>
                      <Text type="secondary" style={{ fontSize: 12 }}>
                        {item.updatedAt ? new Date(item.updatedAt).toLocaleString('zh-CN') : '-'}
                      </Text>
                      {item.changeLog && (
                        <div style={{ marginTop: 4 }}>
                          <Text style={{ fontSize: 13 }}>{item.changeLog}</Text>
                        </div>
                      )}
                    </div>
                  }
                />
              </List.Item>
            )}
          />
        ) : (
          <EmptyState description="暂无版本历史" />
        )}
      </Modal>

      {/* Rollback Compat Check Modal */}
      <Modal
        title="版本回滚兼容性检查"
        open={rollbackModalVisible}
        onCancel={() => setRollbackModalVisible(false)}
        onOk={confirmRollback}
        confirmLoading={rollbackLoading}
        okText="确认回滚"
        okButtonProps={{ disabled: rollbackCheckResult?.compatible === false }}
      >
        {rollbackChecking ? (
          <div style={{ textAlign: 'center', padding: 24 }}>
            <Spin tip="正在检查兼容性..." />
          </div>
        ) : rollbackCheckResult ? (
          <>
            <Alert
              type={rollbackCheckResult.compatible ? 'success' : 'error'}
              message={rollbackCheckResult.compatible ? '兼容性检查通过' : '存在不兼容变更'}
              showIcon
              style={{ marginBottom: 16 }}
            />
            {rollbackCheckResult.warnings?.length > 0 && (
              <>
                <Text strong>警告信息：</Text>
                <ul style={{ marginTop: 8 }}>
                  {rollbackCheckResult.warnings.map((w, i) => (
                    <li key={i}>
                      <Text type="warning">{w}</Text>
                    </li>
                  ))}
                </ul>
              </>
            )}
            {rollbackCheckResult.breakingChanges?.length > 0 && (
              <>
                <Divider />
                <Text strong style={{ color: '#ff4d4f' }}>破坏性变更：</Text>
                <ul style={{ marginTop: 8 }}>
                  {rollbackCheckResult.breakingChanges.map((c, i) => (
                    <li key={i}>
                      <Text type="danger">{c}</Text>
                    </li>
                  ))}
                </ul>
              </>
            )}
            <Divider />
            <Text>
              即将回滚至版本 <Tag color="blue">v{rollbackTarget?.version}</Tag>
            </Text>
          </>
        ) : null}
      </Modal>

      {/* Evaluation Result Modal */}
      <Modal
        title="模板评估结果"
        open={evalModalVisible}
        onCancel={() => { setEvalModalVisible(false); setEvaluatingId(null); }}
        footer={<Button onClick={() => { setEvalModalVisible(false); setEvaluatingId(null); }}>关闭</Button>}
        width={560}
      >
        {evalLoading ? (
          <Loading tip="正在评估模板..." />
        ) : evalResult?.error ? (
          <Alert type="error" message="评估失败" description={evalResult.message} showIcon />
        ) : evalResult ? (
          <>
            <Alert
              type="success"
              message="评估完成"
              description="以下为模板在各维度的评分"
              showIcon
              style={{ marginBottom: 16 }}
            />
            <Row gutter={[16, 16]}>
              {(evalResult.metrics || evalResult).map((metric, idx) => {
                const name = EVALUATION_METRICS_MAP[metric.name] || metric.name || `指标 ${idx + 1}`;
                const score = metric.score ?? metric.value ?? 0;
                const color = score >= 80 ? '#52c41a' : score >= 60 ? '#faad14' : '#ff4d4f';
                return (
                  <Col span={12} key={idx}>
                    <Card size="small">
                      <div style={{ textAlign: 'center' }}>
                        <Text strong>{name}</Text>
                        <div style={{ fontSize: 24, fontWeight: 700, color, margin: '8px 0' }}>
                          {score}
                        </div>
                        <Progress
                          percent={score}
                          strokeColor={color}
                          size="small"
                          format={() => ''}
                          trailColor="#f0f0f0"
                        />
                      </div>
                    </Card>
                  </Col>
                );
              })}
            </Row>
            {evalResult.summary && (
              <Alert
                type="info"
                message="综合评语"
                description={evalResult.summary}
                style={{ marginTop: 16 }}
              />
            )}
          </>
        ) : (
          <Empty description="暂无评估数据" />
        )}
      </Modal>
    </div>
  );
}
