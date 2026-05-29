import React, { useState, useEffect, useCallback } from 'react';
import {
  Card, Table, Button, Upload, Select, Space, message, Tag, Progress,
  Popconfirm, Typography, Tooltip, Row, Col, Alert, Modal,
} from 'antd';
import {
  UploadOutlined, InboxOutlined, DeleteOutlined,
  DatabaseOutlined, FileTextOutlined, ReloadOutlined,
} from '@ant-design/icons';
import PageHeader from '../../components/common/PageHeader';
import EmptyState from '../../components/common/EmptyState';
import courseApi from '../../api/courseApi';
import knowledgeApi from '../../api/knowledgeApi';
import { formatDate, formatDuration } from '../../utils/date';

const { Text } = Typography;
const { Dragger } = Upload;
const { Option } = Select;

const KB_STATUS_MAP = {
  NOT_BUILT: { color: 'default', text: '未构建' },
  BUILDING: { color: 'processing', text: '构建中' },
  READY: { color: 'success', text: '已就绪' },
  FAILED: { color: 'error', text: '构建失败' },
};

export default function TeacherKnowledgeBase() {
  const [loading, setLoading] = useState(false);
  const [documents, setDocuments] = useState([]);
  const [courses, setCourses] = useState([]);
  const [selectedCourse, setSelectedCourse] = useState(null);
  const [kbStatus, setKbStatus] = useState(null);
  const [building, setBuilding] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [pagination, setPagination] = useState({ page: 1, size: 20, total: 0 });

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

  const fetchKbStatus = useCallback(async () => {
    if (!selectedCourse) return;
    try {
      const res = await knowledgeApi.getKnowledgeBaseStatus(selectedCourse);
      setKbStatus(res?.data || res);
    } catch {
      // silently fail
    }
  }, [selectedCourse]);

  useEffect(() => {
    fetchCourses();
  }, []);

  useEffect(() => {
    if (selectedCourse) {
      fetchDocuments();
      fetchKbStatus();
    }
  }, [selectedCourse, fetchDocuments, fetchKbStatus]);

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
    } catch (err) {
      message.error(err.message || `${file.name} 上传失败`);
    } finally {
      setUploading(false);
    }
    return false; // Prevent default upload
  };

  const handleDelete = async (docId) => {
    if (!selectedCourse) return;
    try {
      await knowledgeApi.deleteKnowledgeDocument(selectedCourse, docId);
      message.success('删除成功');
      fetchDocuments();
    } catch (err) {
      message.error(err.message || '删除失败');
    }
  };

  const handleBuild = async () => {
    if (!selectedCourse) {
      message.warning('请先选择课程');
      return;
    }
    setBuilding(true);
    try {
      await knowledgeApi.buildKnowledgeBase(selectedCourse);
      message.success('知识库构建任务已提交');
      // Poll status
      const pollInterval = setInterval(async () => {
        try {
          const res = await knowledgeApi.getKnowledgeBaseStatus(selectedCourse);
          const status = res?.data || res;
          setKbStatus(status);
          if (status?.status === 'READY' || status?.status === 'FAILED') {
            clearInterval(pollInterval);
            setBuilding(false);
            if (status.status === 'READY') {
              message.success('知识库构建完成');
            }
          }
        } catch {
          clearInterval(pollInterval);
          setBuilding(false);
        }
      }, 3000);
    } catch (err) {
      message.error(err.message || '构建失败');
      setBuilding(false);
    }
  };

  const handleCourseChange = (value) => {
    setSelectedCourse(value);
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
      render: (val) => <Tag>{val?.toUpperCase() || '未知'}</Tag>,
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
        const info = map[val] || { color: 'default', text: val };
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

  return (
    <div>
      <PageHeader
        title="知识库管理"
        subtitle="上传课程资料，构建智能知识库"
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
              <Button
                type="primary"
                icon={<DatabaseOutlined />}
                onClick={handleBuild}
                loading={building}
                disabled={kbStatus?.status === 'BUILDING' || building}
              >
                构建知识库
              </Button>
            )}
          </Space>
        }
      />

      {/* Status Alert */}
      {selectedCourse && kbStatus && (
        <Alert
          style={{ marginBottom: 16 }}
          type={
            kbStatus.status === 'READY' ? 'success'
            : kbStatus.status === 'FAILED' ? 'error'
            : kbStatus.status === 'BUILDING' ? 'info'
            : 'info'
          }
          message={
            <Space>
              <span>知识库状态：<Tag color={statusInfo.color}>{statusInfo.text}</Tag></span>
              {kbStatus.documentCount !== undefined && (
                <Text type="secondary">| 文档数：{kbStatus.documentCount}</Text>
              )}
              {kbStatus.chunkCount !== undefined && (
                <Text type="secondary">| 分块数：{kbStatus.chunkCount}</Text>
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
          showIcon
        />
      )}

      {/* Upload Area */}
      <Card style={{ marginBottom: 16 }}>
        <Dragger
          name="file"
          multiple
          accept=".pdf,.doc,.docx,.txt,.md,.ppt,.pptx"
          beforeUpload={handleUpload}
          showUploadList={false}
          disabled={!selectedCourse}
        >
          <p className="ant-upload-drag-icon">
            <InboxOutlined />
          </p>
          <p className="ant-upload-text">点击或拖拽文件到此区域上传</p>
          <p className="ant-upload-hint">
            支持 PDF、Word、TXT、Markdown、PPT 格式
            {!selectedCourse && '（请先选择课程）'}
          </p>
        </Dragger>
      </Card>

      {/* Document List */}
      <Card title={<Space><FileTextOutlined />文档列表</Space>}>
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
    </div>
  );
}
