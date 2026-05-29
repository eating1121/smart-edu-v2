import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Card, Table, Tag, Button, Progress, Typography, Descriptions, message,
} from 'antd';
import {
  DownloadOutlined, FileOutlined, PictureOutlined,
  VideoCameraOutlined, FilePdfOutlined, ReadOutlined,
} from '@ant-design/icons';
import { useAuth } from '../../hooks/useAuth';
import courseApi from '../../api/courseApi';
import knowledgeApi from '../../api/knowledgeApi';
import Loading from '../../components/common/Loading';
import EmptyState from '../../components/common/EmptyState';
import PageHeader from '../../components/common/PageHeader';
import KnowledgeOverview from '../../components/knowledge/KnowledgeOverview';
import { formatDate } from '../../utils/date';

const { Title, Text } = Typography;

const fileIconMap = {
  pdf: <FilePdfOutlined style={{ color: '#ff4d4f' }} />,
  video: <VideoCameraOutlined style={{ color: '#1677ff' }} />,
  image: <PictureOutlined style={{ color: '#52c41a' }} />,
  doc: <FileOutlined style={{ color: '#1677ff' }} />,
  default: <FileOutlined />,
};

function getFileType(filename) {
  if (!filename) return 'default';
  const ext = filename.split('.').pop()?.toLowerCase();
  if (['pdf'].includes(ext)) return 'pdf';
  if (['mp4', 'avi', 'mov', 'mkv'].includes(ext)) return 'video';
  if (['jpg', 'jpeg', 'png', 'gif', 'svg'].includes(ext)) return 'image';
  if (['doc', 'docx'].includes(ext)) return 'doc';
  return 'default';
}

export default function CourseDetail() {
  const { courseId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [course, setCourse] = useState(null);
  const [materials, setMaterials] = useState([]);
  const [overview, setOverview] = useState(null);
  const [overviewLoading, setOverviewLoading] = useState(false);
  const [downloading, setDownloading] = useState(null);

  useEffect(() => {
    if (!courseId) return;
    const fetchData = async () => {
      setLoading(true);
      try {
        const [courseRes, materialRes] = await Promise.all([
          courseApi.getCourse(courseId),
          courseApi.getMaterials(courseId),
        ]);
        setCourse(courseRes.data);
        setMaterials(Array.isArray(materialRes.data) ? materialRes.data : []);
      } catch {
        // handled by interceptor
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [courseId]);

  useEffect(() => {
    if (!courseId) return;
    (async () => {
      setOverviewLoading(true);
      try {
        const res = await knowledgeApi.getKnowledgeOverview(courseId);
        setOverview(res?.data || null);
      } catch {
        setOverview(null);
      } finally {
        setOverviewLoading(false);
      }
    })();
  }, [courseId]);

  const handleDownload = async (material) => {
    setDownloading(material.materialId || material.id);
    try {
      // Use direct download via the file URL in material
      const url = material.fileUrl || material.url;
      if (url) {
        const a = document.createElement('a');
        a.href = url;
        a.download = material.fileName || material.name || 'download';
        a.click();
        message.success('下载已开始');
      } else {
        message.warning('该资源暂无下载链接');
      }
    } catch {
      message.error('下载失败');
    } finally {
      setDownloading(null);
    }
  };

  if (loading) return <Loading />;
  if (!course) return <EmptyState description="课程不存在" actionText="返回课程中心" onAction={() => navigate('/student/courses')} />;

  const materialColumns = [
    {
      title: '类型', dataIndex: 'fileName', key: 'type', width: 50,
      render: (name) => {
        const icon = fileIconMap[getFileType(name)] || fileIconMap.default;
        return <span style={{ fontSize: 20 }}>{icon}</span>;
      },
    },
    {
      title: '文件名', dataIndex: 'fileName', key: 'fileName',
      render: (text, record) => (
        <div>
          <Text strong>{text || record.name || '未命名文件'}</Text>
          {record.description && (
            <div><Text type="secondary" style={{ fontSize: 12 }}>{record.description}</Text></div>
          )}
        </div>
      ),
    },
    {
      title: '大小', dataIndex: 'fileSize', key: 'fileSize', width: 100,
      render: (val) => {
        if (!val) return '-';
        const bytes = parseInt(val);
        if (bytes < 1024) return `${bytes}B`;
        if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)}KB`;
        return `${(bytes / 1024 / 1024).toFixed(1)}MB`;
      },
    },
    {
      title: '上传时间', dataIndex: 'createdAt', key: 'createdAt', width: 160,
      render: (v) => formatDate(v),
    },
    {
      title: '操作', key: 'action', width: 100,
      render: (_, record) => (
        <Button
          type="link"
          icon={<DownloadOutlined />}
          loading={downloading === (record.materialId || record.id)}
          onClick={() => handleDownload(record)}
        >
          下载
        </Button>
      ),
    },
  ];

  return (
    <div>
      <PageHeader
        title={course.courseName || '课程详情'}
        subtitle={course.description}
        extra={
          <Button onClick={() => navigate('/student/courses')}>返回课程中心</Button>
        }
      />

      {/* Course Info */}
      <Card style={{ marginBottom: 16 }}>
        <Descriptions column={{ xs: 1, sm: 2, md: 3 }}>
          {course.category && <Descriptions.Item label="分类"><Tag>{course.category}</Tag></Descriptions.Item>}
          {course.semester && <Descriptions.Item label="学期">{course.semester}</Descriptions.Item>}
          {course.teacherName && <Descriptions.Item label="教师">{course.teacherName}</Descriptions.Item>}
          {course.studentCount !== undefined && <Descriptions.Item label="学生数">{course.studentCount}</Descriptions.Item>}
        </Descriptions>
        {course.progress !== undefined && (
          <div style={{ marginTop: 16 }}>
            <Text type="secondary">学习进度</Text>
            <Progress percent={course.progress || 0} strokeColor="#1677ff" />
          </div>
        )}
      </Card>

      {/* Learning Progress Tracking */}
      {course.chapters?.length > 0 && (
        <Card title="章节进度" style={{ marginBottom: 16 }}>
          {course.chapters.map((chapter, idx) => (
            <div key={chapter.chapterId || idx} style={{ marginBottom: 12, padding: '8px 0', borderBottom: '1px solid #f0f0f0' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                <Text strong>{chapter.title || chapter.name}</Text>
                <Text type="secondary">{chapter.completed ? '已完成' : `${chapter.progress || 0}%`}</Text>
              </div>
              {!chapter.completed && <Progress percent={chapter.progress || 0} size="small" />}
            </div>
          ))}
        </Card>
      )}

      {/* Course Knowledge Overview */}
      <Card
        title={<><ReadOutlined style={{ marginRight: 8 }} />课程知识概览</>}
        style={{ marginBottom: 16 }}
      >
        <KnowledgeOverview
          overview={overview}
          loading={overviewLoading}
          emptyDescription="教师尚未生成课程知识概览"
        />
      </Card>

      {/* Materials */}
      <Card title={`课程资料 (${materials.length})`}>
        {materials.length > 0 ? (
          <Table
            dataSource={materials}
            columns={materialColumns}
            rowKey={(r) => r.materialId || r.id}
            pagination={false}
            size="middle"
          />
        ) : (
          <EmptyState description="暂无课程资料" />
        )}
      </Card>
    </div>
  );
}
