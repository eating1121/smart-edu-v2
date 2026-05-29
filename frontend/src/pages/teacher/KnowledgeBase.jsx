import React, { useState, useEffect, useCallback, useRef, useMemo } from 'react';
import {
  Table, Button, Upload, Select, Space, message, Tag, Progress,
  Popconfirm, Typography, Modal, Input, Row, Col, Tooltip, List,
} from 'antd';
import {
  ReloadOutlined, PlusOutlined, DatabaseOutlined, FileTextOutlined,
  DeleteOutlined, DownloadOutlined, SearchOutlined, UnorderedListOutlined,
  ClockCircleOutlined, BookOutlined, ApartmentOutlined, CloudOutlined,
  ReadOutlined,
} from '@ant-design/icons';
import EmptyState from '../../components/common/EmptyState';
import KnowledgeBlocksModal from '../../components/knowledge/KnowledgeBlocksModal';
import courseApi from '../../api/courseApi';
import knowledgeApi from '../../api/knowledgeApi';
import { formatDate } from '../../utils/date';
import './KnowledgeBase.css';

const { Text } = Typography;
const { Option } = Select;

const KB_STATUS_MAP = {
  NOT_BUILT: { color: 'default', text: '未构建' },
  BUILDING: { color: 'processing', text: '构建中' },
  COMPLETED: { color: 'success', text: '已完成' },
  FAILED: { color: 'error', text: '构建失败' },
};

const PROCESS_STATUS_MAP = {
  PENDING: { className: 'status-pending', text: '待处理' },
  PROCESSING: { className: 'status-processing', text: '处理中' },
  COMPLETED: { className: 'status-completed', text: '已完成' },
  FAILED: { className: 'status-failed', text: '失败' },
};

function formatFileSize(bytes) {
  if (!bytes && bytes !== 0) return '-';
  const kb = bytes / 1024;
  if (kb < 1024) return `${kb.toFixed(2)} KB`;
  return `${(kb / 1024).toFixed(2)} MB`;
}

function getCourseCode(course) {
  return course?.subject || `C-${course?.id ?? ''}`;
}

export default function TeacherKnowledgeBase() {
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [documents, setDocuments] = useState([]);
  const [courses, setCourses] = useState([]);
  const [selectedCourse, setSelectedCourse] = useState(null);
  const [kbStatus, setKbStatus] = useState(null);
  const [overview, setOverview] = useState(null);
  const [overviewLoading, setOverviewLoading] = useState(false);
  const [building, setBuilding] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [pagination, setPagination] = useState({ page: 1, size: 20, total: 0 });
  const [allCourseStatuses, setAllCourseStatuses] = useState({});
  const [courseDocSizes, setCourseDocSizes] = useState({});
  const [recentDocuments, setRecentDocuments] = useState([]);
  const [courseFilter, setCourseFilter] = useState('all');
  const [searchKeyword, setSearchKeyword] = useState('');
  const [carouselIndex, setCarouselIndex] = useState(0);
  const [showAllDocs, setShowAllDocs] = useState(false);
  const [overviewModalOpen, setOverviewModalOpen] = useState(false);
  const [searchModalOpen, setSearchModalOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [searchLoading, setSearchLoading] = useState(false);
  const pollRef = useRef(null);
  const uploadBtnRef = useRef(null);

  const fetchCourses = useCallback(async () => {
    try {
      const res = await courseApi.getMyCourses({ page: 1, size: 100 });
      const data = res?.data?.content || res?.data || res || [];
      const list = Array.isArray(data) ? data : [];
      setCourses(list);
      setSelectedCourse((prev) => prev ?? (list[0]?.id ?? null));
      return list;
    } catch {
      return [];
    }
  }, []);

  const fetchAllCourseMeta = useCallback(async (courseList) => {
    if (!courseList?.length) {
      setAllCourseStatuses({});
      setCourseDocSizes({});
      setRecentDocuments([]);
      return;
    }

    const statuses = {};
    const sizes = {};
    const allDocs = [];

    await Promise.all(
      courseList.map(async (course) => {
        try {
          const [statusRes, docRes] = await Promise.all([
            knowledgeApi.getKnowledgeBaseStatus(course.id),
            knowledgeApi.getKnowledgeDocuments(course.id, { page: 1, size: 50 }),
          ]);
          statuses[course.id] = statusRes?.data || statusRes;
          const content = docRes?.data?.content || [];
          sizes[course.id] = content.reduce((sum, d) => sum + (d.fileSize || 0), 0);
          content.forEach((doc) => {
            allDocs.push({
              ...doc,
              courseId: course.id,
              courseName: course.name,
              courseCode: getCourseCode(course),
            });
          });
        } catch {
          statuses[course.id] = { status: 'NOT_BUILT', documentCount: 0, knowledgePointCount: 0 };
          sizes[course.id] = 0;
        }
      }),
    );

    allDocs.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    setAllCourseStatuses(statuses);
    setCourseDocSizes(sizes);
    setRecentDocuments(allDocs);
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
    if (!selectedCourse) return null;
    try {
      const res = await knowledgeApi.getKnowledgeBaseStatus(selectedCourse);
      const status = res?.data || res;
      setKbStatus(status);
      setAllCourseStatuses((prev) => ({ ...prev, [selectedCourse]: status }));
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

  const refreshAllData = useCallback(async () => {
    setRefreshing(true);
    try {
      const list = await fetchCourses();
      await fetchAllCourseMeta(list);
      if (selectedCourse) {
        await Promise.all([fetchDocuments(), fetchOverview(), fetchKbStatus()]);
      }
      message.success('数据已刷新');
    } finally {
      setRefreshing(false);
    }
  }, [fetchCourses, fetchAllCourseMeta, fetchDocuments, fetchOverview, fetchKbStatus, selectedCourse]);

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
        fetchCourses().then(fetchAllCourseMeta);
      } else if (status?.status === 'FAILED') {
        stopPolling();
        setBuilding(false);
        message.error(status?.message || '知识库构建失败');
      }
    }, 3000);
  }, [fetchKbStatus, fetchDocuments, fetchOverview, fetchCourses, fetchAllCourseMeta, stopPolling]);

  useEffect(() => {
    fetchCourses().then(fetchAllCourseMeta);
  }, [fetchCourses, fetchAllCourseMeta]);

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
      fetchCourses().then(fetchAllCourseMeta);
    } catch (err) {
      message.error(err.message || `${file.name} 上传失败`);
    } finally {
      setUploading(false);
    }
    return false;
  };

  const handleDelete = async (docId, courseId = selectedCourse) => {
    if (!courseId) return;
    try {
      await knowledgeApi.deleteKnowledgeDocument(courseId, docId);
      message.success('删除成功');
      if (courseId === selectedCourse) {
        fetchDocuments();
        fetchKbStatus();
      }
      fetchCourses().then(fetchAllCourseMeta);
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

  const handleTestSearch = async () => {
    if (!selectedCourse) {
      message.warning('请先选择课程');
      return;
    }
    setSearchModalOpen(true);
    setSearchQuery('');
    setSearchResults([]);
  };

  const runKnowledgeSearch = async (keyword) => {
    if (!selectedCourse) return;
    setSearchLoading(true);
    try {
      const res = await knowledgeApi.searchKnowledgePoints(selectedCourse, {
        keyword,
        page: 1,
        size: 50,
      });
      setSearchResults(res?.data?.content || []);
    } catch (err) {
      message.error(err.message || '搜索失败');
      setSearchResults([]);
    } finally {
      setSearchLoading(false);
    }
  };

  const handleDownload = (record) => {
    if (!record.fileUrl) {
      message.warning('文件链接不可用');
      return;
    }
    const url = record.fileUrl.startsWith('http') ? record.fileUrl : record.fileUrl;
    window.open(url, '_blank');
  };

  const aggregateStats = useMemo(() => {
    const statuses = Object.values(allCourseStatuses);
    const kbCount = statuses.filter((s) => s?.status === 'COMPLETED').length;
    const chunkCount = statuses.reduce((sum, s) => sum + (s?.knowledgePointCount || 0), 0);
    const docCount = statuses.reduce((sum, s) => sum + (s?.documentCount || 0), 0);
    const totalSize = Object.values(courseDocSizes).reduce((sum, v) => sum + v, 0);
    return { kbCount, chunkCount, docCount, totalSize };
  }, [allCourseStatuses, courseDocSizes]);

  const filteredCourses = useMemo(() => {
    const kw = searchKeyword.trim().toLowerCase();
    return courses.filter((c) => {
      if (courseFilter !== 'all' && c.id !== courseFilter) return false;
      if (!kw) return true;
      return c.name?.toLowerCase().includes(kw)
        || getCourseCode(c).toLowerCase().includes(kw);
    });
  }, [courses, courseFilter, searchKeyword]);

  useEffect(() => {
    if (carouselIndex >= filteredCourses.length) {
      setCarouselIndex(Math.max(0, filteredCourses.length - 1));
    }
  }, [filteredCourses.length, carouselIndex]);

  useEffect(() => {
    const course = filteredCourses[carouselIndex];
    if (course) {
      setSelectedCourse((prev) => (prev === course.id ? prev : course.id));
    }
  }, [carouselIndex, filteredCourses]);

  const currentCourse = filteredCourses[carouselIndex] || null;
  const currentStatus = currentCourse
    ? (allCourseStatuses[currentCourse.id] || kbStatus)
    : kbStatus;

  const filteredRecentDocs = useMemo(() => {
    const kw = searchKeyword.trim().toLowerCase();
    let docs = recentDocuments;
    if (courseFilter !== 'all') {
      docs = docs.filter((d) => d.courseId === courseFilter);
    }
    if (kw) {
      docs = docs.filter(
        (d) => d.fileName?.toLowerCase().includes(kw)
          || d.courseName?.toLowerCase().includes(kw)
          || d.courseCode?.toLowerCase().includes(kw),
      );
    }
    return docs;
  }, [recentDocuments, courseFilter, searchKeyword]);

  const displayDocs = showAllDocs ? filteredRecentDocs : filteredRecentDocs.slice(0, 8);

  const canBuild = selectedCourse && documents.length > 0 && kbStatus?.status !== 'BUILDING' && !building;
  const statusInfo = KB_STATUS_MAP[kbStatus?.status] || KB_STATUS_MAP.NOT_BUILT;

  const docColumns = [
    {
      title: '文档名称',
      dataIndex: 'fileName',
      key: 'fileName',
      render: (text) => (
        <Space>
          <FileTextOutlined style={{ color: '#1677ff' }} />
          <Text>{text}</Text>
        </Space>
      ),
    },
    {
      title: '课程',
      key: 'course',
      render: (_, record) => (
        <Text>{record.courseName} ({record.courseCode})</Text>
      ),
    },
    {
      title: '上传时间',
      dataIndex: 'createdAt',
      key: 'createdAt',
      width: 170,
      render: (val) => formatDate(val),
    },
    {
      title: '知识块数',
      key: 'chunkCount',
      width: 100,
      align: 'center',
      render: (_, record) => {
        const st = allCourseStatuses[record.courseId];
        if (st?.status === 'COMPLETED' && st?.documentCount === 1) {
          return st.knowledgePointCount || '-';
        }
        return st?.status === 'COMPLETED' ? Math.round((st.knowledgePointCount || 0) / (st.documentCount || 1)) : '-';
      },
    },
    {
      title: '处理状态',
      dataIndex: 'processStatus',
      key: 'processStatus',
      width: 100,
      render: (val) => {
        const info = PROCESS_STATUS_MAP[val] || PROCESS_STATUS_MAP.PENDING;
        return <span className={info.className}>{info.text}</span>;
      },
    },
    {
      title: '操作',
      key: 'action',
      width: 100,
      render: (_, record) => (
        <Space size={4}>
          <Button
            type="default"
            size="small"
            icon={<DownloadOutlined />}
            className="doc-action-btn doc-download-btn"
            onClick={() => handleDownload(record)}
          />
          <Popconfirm
            title="确定删除该文档？"
            description="删除后不可恢复"
            onConfirm={() => handleDelete(record.id, record.courseId)}
          >
            <Button
              type="default"
              size="small"
              danger
              icon={<DeleteOutlined />}
              className="doc-action-btn"
            />
          </Popconfirm>
        </Space>
      ),
    },
  ];

  const vectorizedCount = currentStatus?.status === 'COMPLETED'
    ? (currentStatus?.knowledgePointCount || 0)
    : 0;

  return (
    <div className="knowledge-base-page">
      <div className="kb-page-header">
        <h1 className="kb-page-title">构建课程知识库</h1>
        <div className="kb-header-actions">
          <Button
            className="btn-refresh-data"
            icon={<ReloadOutlined />}
            loading={refreshing}
            onClick={refreshAllData}
          >
            刷新数据
          </Button>
          <Button
            className="btn-upload-doc"
            type="primary"
            icon={<PlusOutlined />}
            loading={uploading}
            disabled={!selectedCourse}
            onClick={() => uploadBtnRef.current?.click()}
          >
            上传文档
          </Button>
        </div>
      </div>

      <div className="hidden-upload">
        <Upload
          multiple
          accept=".pdf,.docx,.txt,.md"
          beforeUpload={handleUpload}
          showUploadList={false}
          disabled={!selectedCourse || uploading}
        >
          <Button ref={uploadBtnRef} type="button" tabIndex={-1} aria-hidden />
        </Upload>
      </div>

      <Row gutter={[16, 16]} style={{ marginBottom: 20 }}>
        <Col xs={24} sm={12} lg={6}>
          <div className="stat-card">
            <div>
              <div className="stat-label">知识库数量</div>
              <div className="stat-value">{aggregateStats.kbCount}</div>
            </div>
            <div className="stat-icon-wrap stat-icon-blue">
              <BookOutlined />
            </div>
          </div>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <div className="stat-card">
            <div>
              <div className="stat-label">知识块数量</div>
              <div className="stat-value">{aggregateStats.chunkCount}</div>
            </div>
            <div className="stat-icon-wrap stat-icon-green">
              <ApartmentOutlined />
            </div>
          </div>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <div className="stat-card">
            <div>
              <div className="stat-label">文档数量</div>
              <div className="stat-value">{aggregateStats.docCount}</div>
            </div>
            <div className="stat-icon-wrap stat-icon-purple">
              <FileTextOutlined />
            </div>
          </div>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <div className="stat-card">
            <div>
              <div className="stat-label">总大小</div>
              <div className="stat-value" style={{ fontSize: 28 }}>
                {formatFileSize(aggregateStats.totalSize)}
              </div>
            </div>
            <div className="stat-icon-wrap stat-icon-orange">
              <CloudOutlined />
            </div>
          </div>
        </Col>
      </Row>

      <div className="panel-card">
        <div className="panel-head">
          <div className="panel-title">
            <DatabaseOutlined className="panel-title-icon" />
            课程知识库
          </div>
          <div className="panel-toolbar">
            <Select
              value={courseFilter}
              style={{ width: 160 }}
              onChange={(val) => {
                setCourseFilter(val);
                setCarouselIndex(0);
                if (val !== 'all') {
                  setSelectedCourse(val);
                }
              }}
            >
              <Option value="all">全部课程</Option>
              {courses.map((c) => (
                <Option key={c.id} value={c.id}>{c.name}</Option>
              ))}
            </Select>
            <Input
              placeholder="搜索课程或文档..."
              prefix={<SearchOutlined style={{ color: '#bfbfbf' }} />}
              value={searchKeyword}
              onChange={(e) => {
                setSearchKeyword(e.target.value);
                setCarouselIndex(0);
              }}
              allowClear
              style={{ width: 220 }}
            />
          </div>
        </div>
        <div className="panel-body">
          {!currentCourse ? (
            <EmptyState description="暂无课程，请先创建课程" />
          ) : (
            <>
              <div className="course-kb-card">
                <div className="course-kb-header">
                  <div>
                    <h2 className="course-kb-name">{currentCourse.name}</h2>
                    <div className="course-kb-code">课程号: {getCourseCode(currentCourse)}</div>
                  </div>
                  <div className="course-kb-actions">
                    {(kbStatus?.status === 'COMPLETED' || overview) ? (
                      <>
                        <Button
                          className="btn-test-search"
                          icon={<SearchOutlined />}
                          onClick={handleTestSearch}
                        >
                          测试搜索
                        </Button>
                        <Button
                          className="btn-view-blocks"
                          type="primary"
                          icon={<ReadOutlined />}
                          onClick={() => setOverviewModalOpen(true)}
                        >
                          查看知识块
                        </Button>
                        <Popconfirm
                          title="清空知识库"
                          description="请删除全部文档后重新生成知识概览"
                          okText="我知道了"
                          cancelButtonProps={{ style: { display: 'none' } }}
                          onConfirm={() => message.info('请逐条删除文档，或删除后重新上传并生成知识概览')}
                        >
                          <Button
                            className="btn-clear-kb"
                            icon={<DeleteOutlined />}
                          >
                            清空知识库
                          </Button>
                        </Popconfirm>
                        {canBuild && (
                          <Button
                            className="btn-build-kb"
                            icon={<DatabaseOutlined />}
                            onClick={handleBuild}
                            loading={building}
                          >
                            重新生成
                          </Button>
                        )}
                      </>
                    ) : (
                      <Tooltip title={documents.length === 0 ? '请先上传文档' : ''}>
                        <Button
                          className="btn-build-kb"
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
                  </div>
                </div>

                <div className="course-kb-stats">
                  <div className="course-stat-box">
                    <div className="value">{currentStatus?.documentCount ?? 0}</div>
                    <div className="label">文档数量</div>
                  </div>
                  <div className="course-stat-box">
                    <div className="value">{currentStatus?.knowledgePointCount ?? 0}</div>
                    <div className="label">知识块</div>
                  </div>
                  <div className="course-stat-box">
                    <div className="value">{vectorizedCount}</div>
                    <div className="label">已向量化</div>
                  </div>
                  <div className="course-stat-box">
                    <div className="value">{formatFileSize(courseDocSizes[currentCourse.id] || 0)}</div>
                    <div className="label">总大小</div>
                  </div>
                </div>

                {kbStatus?.status === 'BUILDING' && (
                  <div className="kb-build-banner">
                    <Space>
                      <Tag color={statusInfo.color}>{statusInfo.text}</Tag>
                      <Text type="secondary">正在生成课程知识概览...</Text>
                      <Progress
                        type="circle"
                        percent={kbStatus.progress || 0}
                        size={22}
                      />
                    </Space>
                  </div>
                )}

                {kbStatus?.aiMode === 'mock' && (
                  <div className="kb-build-banner" style={{ background: '#fff7e6' }}>
                    <Text type="secondary">
                      本地分析模式：未配置 DeepSeek API，使用规则从章节结构提取知识点
                    </Text>
                  </div>
                )}
              </div>

              {filteredCourses.length > 1 && (
                <div className="carousel-dots">
                  {filteredCourses.map((c, idx) => (
                    <button
                      key={c.id}
                      type="button"
                      className={`carousel-dot${idx === carouselIndex ? ' active' : ''}`}
                      aria-label={c.name}
                      onClick={() => setCarouselIndex(idx)}
                    />
                  ))}
                </div>
              )}
            </>
          )}
        </div>
      </div>

      <div className="panel-card">
        <div className="panel-head">
          <div className="panel-title">
            <ClockCircleOutlined className="panel-title-icon" />
            最近上传文档
          </div>
          <Button
            className="view-all-btn"
            icon={<UnorderedListOutlined />}
            onClick={() => setShowAllDocs((v) => !v)}
          >
            {showAllDocs ? '收起列表' : '查看全部'}
          </Button>
        </div>
        <div className="panel-body" style={{ paddingTop: 0 }}>
          {displayDocs.length === 0 && !loading ? (
            <EmptyState
              description="暂无文档，请上传"
              actionText="上传文档"
              onAction={() => uploadBtnRef.current?.click()}
            />
          ) : (
            <Table
              dataSource={displayDocs}
              columns={docColumns}
              rowKey="id"
              loading={loading || refreshing}
              pagination={showAllDocs ? {
                pageSize: 10,
                showTotal: (total) => `共 ${total} 个文档`,
              } : false}
            />
          )}
        </div>
      </div>

      <KnowledgeBlocksModal
        open={overviewModalOpen}
        onClose={() => setOverviewModalOpen(false)}
        courseId={selectedCourse}
        courseName={currentCourse?.name}
        courseCode={currentCourse ? getCourseCode(currentCourse) : ''}
        onChanged={() => {
          fetchOverview();
          fetchKbStatus();
          fetchCourses().then(fetchAllCourseMeta);
        }}
      />

      <Modal
        title={
          <Space>
            <SearchOutlined />
            测试搜索 — {currentCourse?.name}
          </Space>
        }
        open={searchModalOpen}
        onCancel={() => setSearchModalOpen(false)}
        footer={null}
        width={640}
        destroyOnClose
      >
        <Input.Search
          placeholder="输入关键词搜索知识点..."
          enterButton="搜索"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          onSearch={runKnowledgeSearch}
          loading={searchLoading}
          style={{ marginBottom: 16 }}
        />
        <List
          loading={searchLoading}
          locale={{ emptyText: searchQuery ? '未找到匹配知识点' : '请输入关键词开始搜索' }}
          dataSource={searchResults}
          renderItem={(item) => (
            <List.Item>
              <List.Item.Meta
                title={item.knowledgePoint || item.point || item.name}
                description={
                  item.moduleName ? `模块：${item.moduleName}` : undefined
                }
              />
            </List.Item>
          )}
        />
      </Modal>
    </div>
  );
}
