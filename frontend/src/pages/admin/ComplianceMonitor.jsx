import React, { useState, useEffect, useCallback } from 'react';
import {
  Card, Table, Tabs, Tag, Button, Space, Modal, Input, Form, message,
  Upload, Alert, Typography, Progress, Badge, Tooltip, Select,
  DatePicker, Row, Col, Empty, Descriptions, Divider,
} from 'antd';
import {
  CheckCircleOutlined, CloseCircleOutlined, EditOutlined,
  UploadOutlined, WarningOutlined, InboxOutlined,
  ReloadOutlined, EyeOutlined, FlagOutlined,
} from '@ant-design/icons';
import PageHeader from '../../components/common/PageHeader';
import EmptyState from '../../components/common/EmptyState';
import Loading from '../../components/common/Loading';
import complianceApi from '../../api/complianceApi';
import { usePagination } from '../../hooks/usePagination';

const { TextArea } = Input;
const { Text, Title } = Typography;
const { RangePicker } = DatePicker;
const { Option } = Select;

// ===================== Tab 1: AI Content Review =====================
function AIContentReviewTab() {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [reviewModalVisible, setReviewModalVisible] = useState(false);
  const [reviewingId, setReviewingId] = useState(null);
  const [reviewAction, setReviewAction] = useState(null);
  const [reviewComment, setReviewComment] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const res = await complianceApi.getAIContentReviews();
      setData(res.data || res || []);
    } catch (err) { /* interceptor */ }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { fetchData(); }, [fetchData]);

  const openReview = (id, action) => {
    setReviewingId(id);
    setReviewAction(action);
    setReviewComment('');
    setReviewModalVisible(true);
  };

  const submitReview = async () => {
    setSubmitting(true);
    try {
      await complianceApi.reviewAIContent(reviewingId, {
        action: reviewAction,
        comment: reviewComment,
      });
      const actionLabel = { approve: '已通过', reject: '已驳回', request_change: '已要求修改' };
      message.success(actionLabel[reviewAction] || '操作成功');
      setReviewModalVisible(false);
      fetchData();
    } catch (err) { /* interceptor */ }
    finally { setSubmitting(false); }
  };

  const columns = [
    { title: '内容摘要', dataIndex: 'summary', key: 'summary', ellipsis: true, width: 250 },
    {
      title: '置信度',
      dataIndex: 'confidenceScore',
      key: 'confidenceScore',
      width: 100,
      render: (val) => {
        const color = val >= 0.8 ? '#ff4d4f' : val >= 0.5 ? '#faad14' : '#52c41a';
        return (
          <Tooltip title={`${(val * 100).toFixed(1)}%`}>
            <Progress
              percent={Math.round(val * 100)}
              size="small"
              strokeColor={color}
              format={() => `${(val * 100).toFixed(0)}%`}
            />
          </Tooltip>
        );
      },
    },
    { title: '来源', dataIndex: 'source', key: 'source', width: 120 },
    { title: '创建时间', dataIndex: 'createdAt', key: 'createdAt', width: 170,
      render: (v) => v ? new Date(v).toLocaleString('zh-CN') : '-',
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      width: 100,
      render: (s) => {
        const map = { pending: { color: 'orange', text: '待审核' }, approved: { color: 'green', text: '已通过' }, rejected: { color: 'red', text: '已驳回' }, request_change: { color: 'blue', text: '需修改' } };
        const m = map[s] || { color: 'default', text: s };
        return <Tag color={m.color}>{m.text}</Tag>;
      },
    },
    {
      title: '操作', key: 'action', width: 240, fixed: 'right',
      render: (_, record) => (
        <Space size="small">
          <Button size="small" type="primary" ghost icon={<CheckCircleOutlined />}
            onClick={() => openReview(record.id, 'approve')}>通过</Button>
          <Button size="small" danger ghost icon={<CloseCircleOutlined />}
            onClick={() => openReview(record.id, 'reject')}>驳回</Button>
          <Button size="small" icon={<EditOutlined />}
            onClick={() => openReview(record.id, 'request_change')}>要求修改</Button>
        </Space>
      ),
    },
  ];

  return (
    <>
      <Table
        columns={columns}
        dataSource={data}
        rowKey="id"
        loading={loading}
        scroll={{ x: 880 }}
        pagination={{ showSizeChanger: true, showTotal: (t) => `共 ${t} 条` }}
        locale={{ emptyText: <EmptyState description="暂无待审核内容" /> }}
      />
      <Modal
        title="审核操作"
        open={reviewModalVisible}
        onOk={submitReview}
        onCancel={() => setReviewModalVisible(false)}
        confirmLoading={submitting}
        okText="确认"
        cancelText="取消"
      >
        <div style={{ marginBottom: 16 }}>
          <Text strong>操作：</Text>
          <Tag color={reviewAction === 'approve' ? 'green' : reviewAction === 'reject' ? 'red' : 'blue'} style={{ marginLeft: 8 }}>
            {reviewAction === 'approve' ? '通过' : reviewAction === 'reject' ? '驳回' : '要求修改'}
          </Tag>
        </div>
        <div style={{ marginBottom: 8 }}><Text strong>审核意见：</Text></div>
        <TextArea
          rows={4}
          value={reviewComment}
          onChange={(e) => setReviewComment(e.target.value)}
          placeholder="请输入审核意见（选填）"
        />
      </Modal>
    </>
  );
}

// ===================== Tab 2: Anomaly Reports =====================
function AnomalyReportsTab() {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [handleModalVisible, setHandleModalVisible] = useState(false);
  const [handlingId, setHandlingId] = useState(null);
  const [handleNote, setHandleNote] = useState('');

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const res = await complianceApi.getAnomalyReports();
      setData(res.data || res || []);
    } catch (err) { /* interceptor */ }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { fetchData(); }, [fetchData]);

  const handleAction = (id) => {
    setHandlingId(id);
    setHandleNote('');
    setHandleModalVisible(true);
  };

  const submitHandle = async () => {
    try {
      await complianceApi.handleAnomaly(handlingId);
      message.success('异常事件已处理');
      setHandleModalVisible(false);
      fetchData();
    } catch (err) { /* interceptor */ }
  };

  const columns = [
    {
      title: '风险等级',
      dataIndex: 'riskScore',
      key: 'riskScore',
      width: 100,
      sorter: (a, b) => a.riskScore - b.riskScore,
      render: (val) => {
        const isHigh = val >= 80;
        return (
          <Badge
            count={val}
            style={{
              backgroundColor: isHigh ? '#ff4d4f' : val >= 50 ? '#faad14' : '#52c41a',
              fontSize: 12,
              fontWeight: 600,
            }}
            overflowCount={999}
          />
        );
      },
    },
    { title: '事件类型', dataIndex: 'type', key: 'type', width: 140,
      render: (v) => <Tag>{v || '-'}</Tag>,
    },
    { title: '相关用户', dataIndex: 'userName', key: 'userName', width: 120 },
    { title: '描述', dataIndex: 'description', key: 'description', ellipsis: true },
    { title: '发生时间', dataIndex: 'createdAt', key: 'createdAt', width: 170,
      render: (v) => v ? new Date(v).toLocaleString('zh-CN') : '-',
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      width: 100,
      render: (s) => {
        const map = { pending: { color: 'orange', text: '待处理' }, handled: { color: 'green', text: '已处理' } };
        const m = map[s] || { color: 'default', text: s || '未知' };
        return <Tag color={m.color}>{m.text}</Tag>;
      },
    },
    {
      title: '操作',
      key: 'action',
      width: 100,
      render: (_, record) => (
        record.status === 'pending' ? (
          <Button type="primary" size="small" onClick={() => handleAction(record.id)}>
            处理
          </Button>
        ) : (
          <Text type="secondary">已处理</Text>
        )
      ),
    },
  ];

  return (
    <>
      <Table
        columns={columns}
        dataSource={data}
        rowKey="id"
        loading={loading}
        scroll={{ x: 800 }}
        pagination={{ showSizeChanger: true, showTotal: (t) => `共 ${t} 条` }}
        locale={{ emptyText: <EmptyState description="暂无异常报告" /> }}
        rowClassName={(record) => record.riskScore >= 80 ? 'highlighted-risk-row' : ''}
      />
      <Modal
        title="处理异常事件"
        open={handleModalVisible}
        onOk={submitHandle}
        onCancel={() => setHandleModalVisible(false)}
        okText="确认处理"
      >
        <p>确认将此异常事件标记为已处理？</p>
      </Modal>
      <style>{`
        .highlighted-risk-row {
          background-color: #fff2f0;
        }
        .highlighted-risk-row:hover td {
          background-color: #ffd8d2 !important;
        }
      `}</style>
    </>
  );
}

// ===================== Tab 3: Bias Detection =====================
function BiasDetectionTab() {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedReport, setSelectedReport] = useState(null);
  const [detailVisible, setDetailVisible] = useState(false);

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const res = await complianceApi.getBiasReports();
      setData(res.data || res || []);
    } catch (err) { /* interceptor */ }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { fetchData(); }, [fetchData]);

  const showDetail = async (id) => {
    try {
      const res = await complianceApi.getBiasReportDetail(id);
      setSelectedReport(res.data || res);
      setDetailVisible(true);
    } catch (err) { /* interceptor */ }
  };

  const columns = [
    {
      title: '维度',
      dataIndex: 'dimension',
      key: 'dimension',
      width: 100,
      render: (v) => {
        const colorMap = { gender: 'pink', region: 'geekblue', major: 'purple' };
        return <Tag color={colorMap[v] || 'default'}>{v === 'gender' ? '性别' : v === 'region' ? '地区' : v === 'major' ? '专业' : v}</Tag>;
      },
    },
    { title: '分组项', dataIndex: 'groupName', key: 'groupName', width: 120 },
    { title: '均值差', dataIndex: 'meanDifference', key: 'meanDifference', width: 100,
      render: (v) => v?.toFixed?.(4) ?? v,
    },
    {
      title: 'p 值',
      dataIndex: 'pValue',
      key: 'pValue',
      width: 100,
      render: (v) => {
        const num = parseFloat(v);
        const isSignificant = num < 0.05;
        return (
          <span style={{ color: isSignificant ? '#ff4d4f' : 'inherit', fontWeight: isSignificant ? 600 : 'normal' }}>
            {v?.toFixed?.(4) ?? v}
            {isSignificant && <FlagOutlined style={{ marginLeft: 4 }} />}
          </span>
        );
      },
      sorter: (a, b) => (a.pValue || 1) - (b.pValue || 1),
    },
    {
      title: '显著性',
      dataIndex: 'pValue',
      key: 'significant',
      width: 90,
      render: (v) => {
        const num = parseFloat(v);
        return num < 0.05
          ? <Tag color="red">显著</Tag>
          : <Tag color="default">不显著</Tag>;
      },
    },
    { title: '检测时间', dataIndex: 'createdAt', key: 'createdAt', width: 170,
      render: (v) => v ? new Date(v).toLocaleString('zh-CN') : '-',
    },
    {
      title: '操作', key: 'action', width: 80,
      render: (_, record) => (
        <Tooltip title="查看详情">
          <Button type="link" size="small" icon={<EyeOutlined />}
            onClick={() => showDetail(record.id)} />
        </Tooltip>
      ),
    },
  ];

  return (
    <>
      <Table
        columns={columns}
        dataSource={data}
        rowKey="id"
        loading={loading}
        scroll={{ x: 700 }}
        pagination={{ showSizeChanger: true, showTotal: (t) => `共 ${t} 条` }}
        locale={{ emptyText: <EmptyState description="暂无偏见检测报告" /> }}
      />
      <Modal
        title="偏见检测详情"
        open={detailVisible}
        onCancel={() => setDetailVisible(false)}
        footer={<Button onClick={() => setDetailVisible(false)}>关闭</Button>}
        width={640}
      >
        {selectedReport ? (
          <Descriptions column={2} bordered size="small">
            <Descriptions.Item label="维度">{selectedReport.dimension}</Descriptions.Item>
            <Descriptions.Item label="分组项">{selectedReport.groupName}</Descriptions.Item>
            <Descriptions.Item label="均值差">{selectedReport.meanDifference?.toFixed?.(4)}</Descriptions.Item>
            <Descriptions.Item label="p 值">
              <span style={{ color: selectedReport.pValue < 0.05 ? '#ff4d4f' : 'inherit' }}>
                {selectedReport.pValue?.toFixed?.(4)}
                {selectedReport.pValue < 0.05 && ' ⚑'}
              </span>
            </Descriptions.Item>
            <Descriptions.Item label="样本量">{selectedReport.sampleSize ?? '-'}</Descriptions.Item>
            <Descriptions.Item label="ANOVA F值">{selectedReport.fValue?.toFixed?.(4) ?? '-'}</Descriptions.Item>
            <Descriptions.Item label="检测时间" span={2}>
              {selectedReport.createdAt ? new Date(selectedReport.createdAt).toLocaleString('zh-CN') : '-'}
            </Descriptions.Item>
            {selectedReport.description && (
              <Descriptions.Item label="详细描述" span={2}>
                {selectedReport.description}
              </Descriptions.Item>
            )}
          </Descriptions>
        ) : (
          <Loading />
        )}
      </Modal>
    </>
  );
}

// ===================== Tab 4: Policy Documents =====================
function PolicyDocumentsTab() {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [uploadVisible, setUploadVisible] = useState(false);
  const [uploading, setUploading] = useState(false);

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const res = await complianceApi.getPolicyDocuments();
      setData(res.data || res || []);
    } catch (err) { /* interceptor */ }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { fetchData(); }, [fetchData]);

  const handleUpload = async (file) => {
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append('file', file);
      await complianceApi.uploadPolicyDocument(formData);
      message.success('上传成功');
      setUploadVisible(false);
      fetchData();
    } catch (err) { /* interceptor */ }
    finally { setUploading(false); }
    return false;
  };

  const columns = [
    { title: '文档名称', dataIndex: 'fileName', key: 'fileName', ellipsis: true },
    { title: '版本', dataIndex: 'version', key: 'version', width: 80 },
    { title: '上传时间', dataIndex: 'createdAt', key: 'createdAt', width: 170,
      render: (v) => v ? new Date(v).toLocaleString('zh-CN') : '-',
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      width: 100,
      render: (s) => {
        const map = { active: { color: 'green', text: '生效中' }, archived: { color: 'default', text: '已归档' } };
        const m = map[s] || { color: 'default', text: s || '-' };
        return <Tag color={m.color}>{m.text}</Tag>;
      },
    },
    {
      title: '操作', key: 'action', width: 100,
      render: (_, record) => (
        record.fileUrl ? (
          <Button type="link" size="small" href={record.fileUrl} target="_blank">
            下载
          </Button>
        ) : '-'
      ),
    },
  ];

  return (
    <>
      <div style={{ marginBottom: 16, textAlign: 'right' }}>
        <Button type="primary" icon={<UploadOutlined />} onClick={() => setUploadVisible(true)}>
          上传政策文档
        </Button>
      </div>
      <Table
        columns={columns}
        dataSource={data}
        rowKey="id"
        loading={loading}
        pagination={{ showSizeChanger: true, showTotal: (t) => `共 ${t} 条` }}
        locale={{ emptyText: <EmptyState description="暂无政策文档" actionText="上传文档" onAction={() => setUploadVisible(true)} /> }}
      />
      <Modal
        title="上传政策文档"
        open={uploadVisible}
        onCancel={() => setUploadVisible(false)}
        footer={null}
        destroyOnClose
      >
        <Upload.Dragger
          accept=".pdf,.doc,.docx,.md,.txt"
          multiple={false}
          showUploadList={true}
          beforeUpload={(file) => {
            handleUpload(file);
            return false;
          }}
        >
          <p className="ant-upload-drag-icon"><InboxOutlined /></p>
          <p className="ant-upload-text">点击或拖拽文档到此区域</p>
          <p className="ant-upload-hint">支持 PDF、Word、Markdown、纯文本格式</p>
        </Upload.Dragger>
      </Modal>
    </>
  );
}

// ===================== Main Component =====================
export default function ComplianceMonitor() {
  const [activeTab, setActiveTab] = useState('ai-content');

  const tabItems = [
    { key: 'ai-content', label: 'AI 内容审核', children: <AIContentReviewTab /> },
    { key: 'anomaly', label: '异常行为报告', children: <AnomalyReportsTab /> },
    { key: 'bias', label: '偏见检测报告', children: <BiasDetectionTab /> },
    { key: 'policy', label: '政策文档管理', children: <PolicyDocumentsTab /> },
  ];

  return (
    <div style={{ padding: 24 }}>
      <PageHeader
        title="合规监控"
        subtitle="AI 内容审核、异常行为监控、偏见检测与政策文档管理"
      />
      <Card style={{ marginTop: 16 }}>
        <Tabs
          activeKey={activeTab}
          onChange={setActiveTab}
          items={tabItems}
          destroyInactiveTabPane={false}
        />
      </Card>
    </div>
  );
}
