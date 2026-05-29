import React, { useState, useEffect, useCallback } from 'react';
import {
  Modal, Input, Select, Button, Space, Popconfirm, Form, message, Pagination, Spin, Empty,
} from 'antd';
import {
  UnorderedListOutlined, EditOutlined, DeleteOutlined, EyeOutlined,
  PlusOutlined, CloseOutlined,
} from '@ant-design/icons';
import knowledgeApi from '../../api/knowledgeApi';
import EmptyState from '../common/EmptyState';
import { formatDate } from '../../utils/date';
import './KnowledgeBlocksModal.css';

const { TextArea } = Input;
const { Option } = Select;

const STATUS_LABEL = {
  PROCESSED: '已处理',
  PENDING: '待处理',
  FAILED: '失败',
};

export default function KnowledgeBlocksModal({
  open,
  onClose,
  courseId,
  courseName,
  courseCode,
  onChanged,
}) {
  const [loading, setLoading] = useState(false);
  const [chunks, setChunks] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [pageSize] = useState(10);
  const [keyword, setKeyword] = useState('');
  const [sourceFile, setSourceFile] = useState('all');
  const [sourceFiles, setSourceFiles] = useState([]);
  const [editOpen, setEditOpen] = useState(false);
  const [detailOpen, setDetailOpen] = useState(false);
  const [createOpen, setCreateOpen] = useState(false);
  const [activeChunk, setActiveChunk] = useState(null);
  const [saving, setSaving] = useState(false);
  const [form] = Form.useForm();

  const fetchChunks = useCallback(async () => {
    if (!courseId || !open) return;
    setLoading(true);
    try {
      const res = await knowledgeApi.getKnowledgeChunks(courseId, {
        keyword,
        sourceFile,
        page,
        size: pageSize,
      });
      const data = res?.data || {};
      setChunks(data.content || []);
      setTotal(data.totalElements || 0);
      setSourceFiles(data.sourceFiles || []);
    } catch (err) {
      message.error(err.message || '获取知识块失败');
      setChunks([]);
      setTotal(0);
    } finally {
      setLoading(false);
    }
  }, [courseId, open, keyword, sourceFile, page, pageSize]);

  useEffect(() => {
    if (open) {
      fetchChunks();
    } else {
      setKeyword('');
      setSourceFile('all');
      setPage(1);
    }
  }, [open, fetchChunks]);

  const handleSearch = (value) => {
    setKeyword(value);
    setPage(1);
  };

  const handleSourceFilter = (value) => {
    setSourceFile(value);
    setPage(1);
  };

  const openCreate = () => {
    setActiveChunk(null);
    form.setFieldsValue({
      content: '',
      moduleName: '',
      sourceFile: sourceFiles[0] || '',
    });
    setCreateOpen(true);
  };

  const openEdit = (chunk) => {
    setActiveChunk(chunk);
    form.setFieldsValue({
      content: chunk.content,
      moduleName: chunk.moduleName,
      sourceFile: chunk.sourceFile,
    });
    setEditOpen(true);
  };

  const openDetail = async (chunk) => {
    try {
      const res = await knowledgeApi.getKnowledgeChunk(courseId, chunk.id);
      setActiveChunk(res?.data || chunk);
      setDetailOpen(true);
    } catch {
      setActiveChunk(chunk);
      setDetailOpen(true);
    }
  };

  const handleCreate = async () => {
    const values = await form.validateFields();
    setSaving(true);
    try {
      await knowledgeApi.createKnowledgeChunk(courseId, values);
      message.success('知识块已添加');
      setCreateOpen(false);
      fetchChunks();
      onChanged?.();
    } catch (err) {
      message.error(err.message || '添加失败');
    } finally {
      setSaving(false);
    }
  };

  const handleUpdate = async () => {
    const values = await form.validateFields();
    setSaving(true);
    try {
      await knowledgeApi.updateKnowledgeChunk(courseId, activeChunk.id, values);
      message.success('知识块已更新');
      setEditOpen(false);
      fetchChunks();
      onChanged?.();
    } catch (err) {
      message.error(err.message || '更新失败');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (chunkId) => {
    try {
      await knowledgeApi.deleteKnowledgeChunk(courseId, chunkId);
      message.success('知识块已删除');
      fetchChunks();
      onChanged?.();
    } catch (err) {
      message.error(err.message || '删除失败');
    }
  };

  return (
    <>
      <Modal
        open={open}
        onCancel={onClose}
        footer={null}
        width={920}
        closable={false}
        destroyOnClose
        className="kb-blocks-modal"
        styles={{ body: { padding: 0 } }}
      >
        <div className="kb-blocks-modal-header">
          <div className="title-wrap">
            <span className="title-icon"><UnorderedListOutlined /></span>
            <span>{courseName} - 知识块详情</span>
          </div>
          <button type="button" className="close-btn" onClick={onClose} aria-label="关闭">
            <CloseOutlined />
          </button>
        </div>

        <div className="kb-blocks-modal-body">
          <div className="kb-blocks-info-bar">
            <div>
              <span className="course-name">{courseName}</span>
              <span className="course-code">{courseCode}</span>
            </div>
            <span className="total-count">共 {total} 个知识块</span>
          </div>

          <div className="kb-blocks-toolbar">
            <Input.Search
              className="search-input"
              placeholder="搜索知识块内容..."
              allowClear
              onSearch={handleSearch}
              onChange={(e) => {
                if (!e.target.value) handleSearch('');
              }}
            />
            <Select
              value={sourceFile}
              style={{ width: 160 }}
              onChange={handleSourceFilter}
            >
              <Option value="all">所有文件</Option>
              {sourceFiles.map((file) => (
                <Option key={file} value={file}>{file}</Option>
              ))}
            </Select>
            <Button type="primary" icon={<PlusOutlined />} onClick={openCreate}>
              新增知识块
            </Button>
          </div>

          <Spin spinning={loading}>
            <div className="kb-blocks-list">
              {!loading && chunks.length === 0 ? (
                <EmptyState
                  description="暂无知识块，请先生成知识概览或手动添加"
                  actionText="新增知识块"
                  onAction={openCreate}
                />
              ) : (
                chunks.map((chunk) => (
                  <div key={chunk.id} className="kb-block-card">
                    <div className="kb-block-card-header">
                      <div className="kb-block-card-title">
                        知识块 #{chunk.blockNumber}
                        <span className="source-file">{chunk.sourceFile}</span>
                      </div>
                      <div className="kb-block-card-actions">
                        <span className="kb-block-status">
                          {STATUS_LABEL[chunk.status] || '已处理'}
                        </span>
                        <Button
                          size="small"
                          icon={<EditOutlined />}
                          style={{ color: '#fa8c16', borderColor: '#ffd591' }}
                          onClick={() => openEdit(chunk)}
                        >
                          编辑
                        </Button>
                        <Popconfirm
                          title="确定删除该知识块？"
                          description="删除后不可恢复"
                          onConfirm={() => handleDelete(chunk.id)}
                        >
                          <Button
                            size="small"
                            danger
                            icon={<DeleteOutlined />}
                          >
                            删除
                          </Button>
                        </Popconfirm>
                        <Button
                          size="small"
                          icon={<EyeOutlined />}
                          onClick={() => openDetail(chunk)}
                        >
                          查看详情
                        </Button>
                      </div>
                    </div>
                    <div className="kb-block-card-content">{chunk.content}</div>
                    <div className="kb-block-card-footer">
                      <span>创建时间: {formatDate(chunk.createdAt, 'YYYY/MM/DD HH:mm:ss')}</span>
                      <span className="block-id">块ID: {chunk.id}</span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </Spin>

          {total > pageSize && (
            <div className="kb-blocks-pagination">
              <Pagination
                current={page}
                pageSize={pageSize}
                total={total}
                onChange={(p) => setPage(p)}
                showSizeChanger={false}
              />
            </div>
          )}
        </div>
      </Modal>

      <Modal
        title="新增知识块"
        open={createOpen}
        onCancel={() => setCreateOpen(false)}
        onOk={handleCreate}
        confirmLoading={saving}
        destroyOnClose
      >
        <Form form={form} layout="vertical">
          <Form.Item
            name="content"
            label="知识块内容"
            rules={[{ required: true, message: '请输入知识块内容' }]}
          >
            <TextArea rows={5} placeholder="输入知识块文本内容..." />
          </Form.Item>
          <Form.Item name="moduleName" label="所属模块">
            <Input placeholder="例如：第一章 概述" />
          </Form.Item>
          <Form.Item name="sourceFile" label="来源文件">
            {sourceFiles.length > 0 ? (
              <Select placeholder="选择来源文件" allowClear showSearch>
                {sourceFiles.map((file) => (
                  <Option key={file} value={file}>{file}</Option>
                ))}
              </Select>
            ) : (
              <Input placeholder="输入来源文件名" />
            )}
          </Form.Item>
        </Form>
      </Modal>

      <Modal
        title={`编辑知识块 #${activeChunk?.blockNumber || ''}`}
        open={editOpen}
        onCancel={() => setEditOpen(false)}
        onOk={handleUpdate}
        confirmLoading={saving}
        destroyOnClose
      >
        <Form form={form} layout="vertical">
          <Form.Item
            name="content"
            label="知识块内容"
            rules={[{ required: true, message: '请输入知识块内容' }]}
          >
            <TextArea rows={5} />
          </Form.Item>
          <Form.Item name="moduleName" label="所属模块">
            <Input />
          </Form.Item>
          <Form.Item name="sourceFile" label="来源文件">
            <Select allowClear showSearch>
              {sourceFiles.map((file) => (
                <Option key={file} value={file}>{file}</Option>
              ))}
            </Select>
          </Form.Item>
        </Form>
      </Modal>

      <Modal
        title={`知识块详情 #${activeChunk?.blockNumber || ''}`}
        open={detailOpen}
        onCancel={() => setDetailOpen(false)}
        footer={[
          <Button key="close" onClick={() => setDetailOpen(false)}>关闭</Button>,
          activeChunk && (
            <Button
              key="edit"
              type="primary"
              icon={<EditOutlined />}
              onClick={() => {
                setDetailOpen(false);
                openEdit(activeChunk);
              }}
            >
              编辑
            </Button>
          ),
        ]}
        width={720}
        destroyOnClose
      >
        {activeChunk ? (
          <Space direction="vertical" size="middle" style={{ width: '100%' }}>
            <div>
              <strong>来源文件：</strong>{activeChunk.sourceFile}
            </div>
            <div>
              <strong>所属模块：</strong>{activeChunk.moduleName}
            </div>
            <div>
              <strong>状态：</strong>{STATUS_LABEL[activeChunk.status] || '已处理'}
            </div>
            <div>
              <strong>创建时间：</strong>
              {formatDate(activeChunk.createdAt, 'YYYY/MM/DD HH:mm:ss')}
            </div>
            <div>
              <strong>块ID：</strong>
              <span style={{ fontFamily: 'monospace' }}>{activeChunk.id}</span>
            </div>
            <div style={{ whiteSpace: 'pre-wrap', lineHeight: 1.8, color: '#595959' }}>
              {activeChunk.content}
            </div>
          </Space>
        ) : (
          <Empty description="暂无数据" />
        )}
      </Modal>
    </>
  );
}
