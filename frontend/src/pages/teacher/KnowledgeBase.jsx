import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  Card, Table, Button, Upload, Select, Space, message, Tag, Progress,
  Popconfirm, Typography, Alert, Tooltip,
} from 'antd';
import {
  InboxOutlined, DeleteOutlined,
  DatabaseOutlined, FileTextOutlined, ReadOutlined,
} from '@ant-design/icons';
import PageHeader from '../../components/common/PageHeader';
import EmptyState from '../../components/common/EmptyState';
import KnowledgeOverview from '../../components/knowledge/KnowledgeOverview';
import courseApi from '../../api/courseApi';
import knowledgeApi from '../../api/knowledgeApi';
import { formatDate } from '../../utils/date';

const { Text } = Typography;
const { Dragger } = Upload;
const { Option } = Select;

const KB_STATUS_MAP = {
  NOT_BUILT: { color: 'default', text: '未构建' },
  BUILDING: { color: 'processing', text: '构建中' },
  COMPLETED: { color: 'success', text: '已完成' },
  FAILED: { color: 'error', text: '构建失败' },
};

export default function TeacherKnowledgeBase() {
  const [loading, setLoading] = useState(false);
  const [documents, setDocuments] = useState([]);
  const [courses, setCourses] = useState([]);
  const [selectedCourse, setSelectedCourse] = useState(null);
  const [kbStatus, setKbStatus] = useState(null);
  const [overview, setOverview] = useState(null);
  const [overviewLoading, setOverviewLoading] = useState(false);
  const [building, setBuilding] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [pagination, setPagination] = useState({ page: 1, size: 20, total: 0 });
  const pollRef = useRef(null);

  const fetchCourses = useCallback(async () => {
    try {
      const res = await courseApi.getMyCourses({ page: 1, size: 100 });
      const data = res?.data?.content || res?.data || res || [];
      const list = Array.isArray(data) ? data : [];
      setCourses(list);
      setSelectedCourse((prev) => prev ?? (list[0]?.id ?? null));
    } catch {
      // silently fail
    }
  }, []);

  const fetchDocuments = useCallback(async () => {
    if (!selectedCourse) return;
    setLoading(true);
    try {
      const res = await knowledgeApi.getKnowledgeDocuments(selectedCourse, {
        page: pagination.page,
        size: pagination.size,
      });
      const data = res?.data;
      if (data) {
        setDocuments(Array.isArray(data.content) ? data.content : Array.isArray(data) ? data : []);
        setPagination((prev) => ({
          ...prev,
          total: data.totalElements ?? data.total ?? 0,
        }));
      } else {
        setDocuments(Array.isArray(res) ? res : []);
      }
    } catch (err) {
      message.error(err.message || '获取文档列表失败');
    } finally {
      setLoading(false);
    }
  }, [selectedCourse, pagination.page, pagination.size]);

  const fetchOverview = useCallback(async () => {
    if (!selectedCourse) return;
    setOverviewLoading(true);
    try {
      const res = await knowledgeApi.getKnowledgeOverview(selectedCourse);
      setOverview(res?.data || null);
    } catch {
      setOverview(null);
    } finally {
      setOverviewLoading(false);
    }
  }, [selectedCourse]);

  const fetchKbStatus = useCallback(async () => {
    if (!selectedCourse) return;
    try {
      const res = await knowledgeApi.getKnowledgeBaseStatus(selectedCourse);
      const status = res?.data || res;
      setKbStatus(status);
      if (status?.status === 'BUILDING') {
        setBuilding(true);
      } else if (status?.status === 'COMPLETED' || status?.status === 'FAILED') {
        setBuilding(false);
      }
      return status;
    } catch {
      return null;
    }
  }, [selectedCourse]);

  const stopPolling = useCallback(() => {
    if (pollRef.current) {
      clearInterval(pollRef.current);
      pollRef.current = null;
    }
  }, []);

  const startPolling = useCallback(() => {
    stopPolling();
    pollRef.current = setInterval(async () => {
      const status = await fetchKbStatus();
      if (status?.status === 'COMPLETED') {
        stopPolling();
        setBuilding(false);
        message.success('课程知识概览生成完成');
        fetchDocuments();
        fetchOverview();
      } else if (status?.status === 'FAILED') {
        stopPolling();
        setBuilding(false);
        message.error(status?.message || '知识库构建失败');
      }
    }, 3000);
  }, [fetchKbStatus, fetchDocuments, fetchOverview, stopPolling]);

  useEffect(() => {
    fetchCourses();
  }, [fetchCourses]);

  useEffect(() => {
    if (selectedCourse) {
      fetchDocuments();
      fetchOverview();
      fetchKbStatus().then((status) => {
        if (status?.status === 'BUILDING') {
          startPolling();
        }
      });
    }
    return () => stopPolling();
  }, [selectedCourse, fetchDocuments, fetchOverview, fetchKbStatus, startPolling, stopPolling]);

  const handleUpload = async (file) => {
    if (!selectedCourse) {
      message.warning('请先选择课程');
      return false;
    }
    const formData = new FormData();
    formData.append('file', file);
    setUploading(true);
    try {
      await knowledgeApi.uploadKnowledgeFiles(selectedCourse, formData);
      message.success(`${file.name} 上传成功`);
      fetchDocuments();
      fetchKbStatus();
    } catch (err) {
      message.error(err.message || `${file.name} 上传失败`);
    } finally {
      setUploading(false);
    }
    return false;
  };

  const handleDelete = async (docId) => {
    if (!selectedCourse) return;
    try {
      await knowledgeApi.deleteKnowledgeDocument(selectedCourse, docId);
      message.success('删除成功');
      fetchDocuments();
      fetchKbStatus();
    } catch (err) {
      message.error(err.message || '删除失败');
    }
  };

  const handleBuild = async () => {
    if (!selectedCourse) {
      message.warning('请先选择课程');
      return;
    }
    if (documents.length === 0) {
      message.warning('请先上传课程文档');
      return;
    }
    setBuilding(true);
    try {
      await knowledgeApi.buildKnowledgeBase(selectedCourse);
      message.success('正在通读资料并生成课程知识概览...');
      await fetchKbStatus();
      startPolling();
    } catch (err) {
      message.error(err.message || '构建失败');
      setBuilding(false);
    }
  };

  const handleCourseChange = (value) => {
    stopPolling();
    setBuilding(false);
    setSelectedCourse(value);
    setOverview(null);
    setPagination((prev) => ({ ...prev, page: 1 }));
  };

  const columns = [
    {
      title: '文件名',
      dataIndex: 'fileName',
      key: 'fileName',
      render: (text, record) => (
        <Space>
          <FileTextOutlined />
          <Text>{text || record.name || record.fileName}</Text>
        </Space>
      ),
    },
    {
      title: '类型',
      dataIndex: 'fileType',
      key: 'fileType',
      width: 100,
      render: (val) => <Tag>{val?.split('/').pop()?.toUpperCase() || '未知'}</Tag>,
    },
    {
      title: '大小',
      dataIndex: 'fileSize',
      key: 'fileSize',
      width: 100,
      render: (val) => {
        if (!val && val !== 0) return '-';
        const kb = val / 1024;
        if (kb < 1024) return `${kb.toFixed(1)} KB`;
        return `${(kb / 1024).toFixed(1)} MB`;
      },
    },
    {
      title: '上传时间',
      dataIndex: 'createdAt',
      key: 'createdAt',
      width: 160,
      render: (val) => formatDate(val),
    },
    {
      title: '状态',
      dataIndex: 'processStatus',
      key: 'processStatus',
      width: 100,
      render: (val) => {
        const map = {
          PENDING: { color: 'default', text: '待处理' },
          PROCESSING: { color: 'processing', text: '处理中' },
          COMPLETED: { color: 'success', text: '已完成' },
          FAILED: { color: 'error', text: '失败' },
        };
        const info = map[val] || { color: 'default', text: val || '待处理' };
        return <Tag color={info.color}>{info.text}</Tag>;
      },
    },
    {
      title: '操作',
      key: 'action',
      width: 80,
      render: (_, record) => (
        <Popconfirm
          title="确定删除该文档？"
          description="删除后不可恢复"
          onConfirm={() => handleDelete(record.id)}
        >
          <Button type="text" size="small" danger icon={<DeleteOutlined />} />
        </Popconfirm>
      ),
    },
  ];

  const statusInfo = KB_STATUS_MAP[kbStatus?.status] || KB_STATUS_MAP.NOT_BUILT;
  const canBuild = selectedCourse && documents.length > 0 && kbStatus?.status !== 'BUILDING' && !building;

  return (
    <div>
      <PageHeader
        title="知识库管理"
        subtitle="上传课程资料，AI 通读全文并生成课程知识概览"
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
            {selectedCourse && (
              <Tooltip title={documents.length === 0 ? '请先上传文档' : ''}>
                <Button
                  type="primary"
                  icon={<DatabaseOutlined />}
                  onClick={handleBuild}
                  loading={building}
                  disabled={!canBuild}
                >
                  生成知识概览
                </Button>
              </Tooltip>
            )}
          </Space>
        }
      />

      {selectedCourse && kbStatus && (
        <Alert
          style={{ marginBottom: 16 }}
          type={
            kbStatus.status === 'COMPLETED' ? 'success'
            : kbStatus.status === 'FAILED' ? 'error'
            : kbStatus.status === 'BUILDING' ? 'info'
            : 'info'
          }
          message={
            <Space wrap>
              <span>知识库状态：<Tag color={statusInfo.color}>{statusInfo.text}</Tag></span>
              {kbStatus.documentCount !== undefined && (
                <Text type="secondary">| 文档数：{kbStatus.documentCount}</Text>
              )}
              {kbStatus.knowledgePointCount !== undefined && (
                <Text type="secondary">| 知识点：{kbStatus.knowledgePointCount}</Text>
              )}
              {kbStatus.moduleCount !== undefined && kbStatus.moduleCount > 0 && (
                <Text type="secondary">| 模块数：{kbStatus.moduleCount}</Text>
              )}
              {kbStatus.aiMode === 'mock' && (
                <Tag color="orange">本地分析模式</Tag>
              )}
              {kbStatus.status === 'BUILDING' && (
                <Progress
                  type="circle"
                  percent={kbStatus.progress || 0}
                  size={20}
                  style={{ marginLeft: 8 }}
                />
              )}
            </Space>
          }
          description={
            kbStatus.status === 'FAILED'
              ? kbStatus.message
              : kbStatus.aiMode === 'mock'
                ? '当前未配置 DeepSeek API，使用本地规则从教材章节结构提取知识点。如需更精准分析，请在 backend/.env 中设置 DEEPSEEK_API_KEY 和 DEEPSEEK_MODE=live 后重新生成。'
                : undefined
          }
          showIcon
        />
      )}

      <Card style={{ marginBottom: 16 }} loading={uploading}>
        <Dragger
          name="file"
          multiple
          accept=".pdf,.docx,.txt,.md"
          beforeUpload={handleUpload}
          showUploadList={false}
          disabled={!selectedCourse || uploading}
        >
          <p className="ant-upload-drag-icon">
            <InboxOutlined />
          </p>
          <p className="ant-upload-text">点击或拖拽文件到此区域上传</p>
          <p className="ant-upload-hint">
            支持 PDF、DOCX、TXT、Markdown 格式，单文件最大 200MB
            {!selectedCourse && '（请先选择课程）'}
            {uploading && '（上传中...）'}
          </p>
        </Dragger>
      </Card>

      <Card title={<Space><FileTextOutlined />文档列表</Space>} style={{ marginBottom: 16 }}>
        {!selectedCourse ? (
          <EmptyState description="请先选择课程" />
        ) : documents.length === 0 && !loading ? (
          <EmptyState
            description="暂无文档，请上传"
            actionText="上传文档"
            onAction={() => document.querySelector('.ant-upload-drag')?.click()}
          />
        ) : (
          <Table
            dataSource={documents}
            columns={columns}
            rowKey="id"
            loading={loading}
            pagination={{
              current: pagination.page,
              pageSize: pagination.size,
              total: pagination.total,
              showSizeChanger: true,
              showTotal: (total) => `共 ${total} 个文档`,
              onChange: (page, size) => setPagination((prev) => ({ ...prev, page, size })),
            }}
          />
        )}
      </Card>

      <Card title={<Space><ReadOutlined />课程知识概览</Space>}>
        {!selectedCourse ? (
          <EmptyState description="请先选择课程" />
        ) : (
          <KnowledgeOverview
            overview={overview}
            loading={overviewLoading}
            emptyDescription="尚未生成知识概览，请上传资料后点击「生成知识概览」"
          />
        )}
      </Card>
    </div>
  );
}
