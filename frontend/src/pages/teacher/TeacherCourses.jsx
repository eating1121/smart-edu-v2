import React, { useState, useEffect, useCallback, useMemo } from 'react';
import {
  Button, Space, message,
  Popconfirm, Input, Row, Col, Select, Pagination, Spin,
} from 'antd';
import {
  PlusOutlined, EditOutlined, DeleteOutlined,
  ReloadOutlined, UnorderedListOutlined, TeamOutlined,
  BarChartOutlined, ReadOutlined, SearchOutlined,
} from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import EmptyState from '../../components/common/EmptyState';
import CreateCourseModal from '../../components/course/CreateCourseModal';
import StudentManagementModal from '../../components/course/StudentManagementModal';
import courseApi from '../../api/courseApi';
import './TeacherCourses.css';

const { Option } = Select;

const STATUS_MAP = {
  ACTIVE: { className: '', text: '进行中' },
  PENDING: { className: 'pending', text: '待开始' },
  FINISHED: { className: 'finished', text: '已结束' },
  ARCHIVED: { className: 'finished', text: '已归档' },
};

const SORT_OPTIONS = [
  { value: 'newest', label: '最新创建' },
  { value: 'name', label: '课程名称' },
  { value: 'students', label: '学生数量' },
];

function guessSemester(createdAt) {
  if (!createdAt) return '未设置';
  const d = new Date(createdAt);
  const month = d.getMonth() + 1;
  const season = month >= 2 && month <= 7 ? '春' : '秋';
  return `${d.getFullYear()}${season}`;
}

function CourseCard({ course, onEdit, onDelete, onStudents, onAnalysis, onExam }) {
  const status = STATUS_MAP[course.status] || { className: '', text: course.status || '未知' };

  return (
    <div className="course-card">
      <div className="course-card-body">
        <div className="course-card-header">
          <div style={{ flex: 1, minWidth: 0 }}>
            <h3 className="course-name" onClick={onEdit}>{course.name}</h3>
          </div>
          <span className={`status-badge ${status.className}`}>
            <span className="status-dot" />
            {status.text}
          </span>
        </div>

        <div className="course-desc-box">
          {course.description || '暂无课程描述'}
        </div>

        <div className="course-stats">
          <div>
            <div className="stat-value">{course.studentCount ?? 0}</div>
            <div className="stat-label">学生</div>
          </div>
          <div>
            <div className="stat-value">{course.credits ?? '—'}</div>
            <div className="stat-label">学分</div>
          </div>
          <div>
            <div className="stat-value">{course.creditHours ?? '—'}</div>
            <div className="stat-label">学时</div>
          </div>
        </div>

        <div className="course-meta">
          <span className="meta-label">学期</span>
          <span>{course.semester || guessSemester(course.createdAt)}</span>
        </div>
        <div className="course-meta">
          <span className="meta-label">时间</span>
          <span>{course.scheduleTime || '未设置'}</span>
        </div>
        <div className="course-meta">
          <span className="meta-label">地点</span>
          <span>{course.location || '未设置'}</span>
        </div>

        <div style={{ textAlign: 'right', marginTop: 4 }}>
          <Popconfirm
            title="确定归档该课程？"
            description="归档后课程将不再显示在列表中"
            onConfirm={onDelete}
          >
            <Button type="link" className="delete-btn" icon={<DeleteOutlined />} size="small">
              归档
            </Button>
          </Popconfirm>
        </div>
      </div>

      <div className="course-actions">
        <button type="button" className="course-action-btn students" onClick={onStudents}>
          <TeamOutlined style={{ fontSize: 16 }} />
          学生
        </button>
        <button type="button" className="course-action-btn edit" onClick={onEdit}>
          <EditOutlined style={{ fontSize: 16 }} />
          编辑
        </button>
        <button type="button" className="course-action-btn analysis" onClick={onAnalysis}>
          <BarChartOutlined style={{ fontSize: 16 }} />
          分析
        </button>
        <button type="button" className="course-action-btn exam" onClick={onExam}>
          <ReadOutlined style={{ fontSize: 16 }} />
          考试
        </button>
      </div>
    </div>
  );
}

export default function TeacherCourses() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [courses, setCourses] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, size: 12, total: 0 });
  const [keyword, setKeyword] = useState('');
  const [searchInput, setSearchInput] = useState('');
  const [sortBy, setSortBy] = useState('newest');
  const [statusFilter, setStatusFilter] = useState('all');
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [studentMgmtCourse, setStudentMgmtCourse] = useState(null);

  const fetchCourses = useCallback(async () => {
    setLoading(true);
    try {
      const res = await courseApi.getMyCourses({
        page: pagination.page,
        size: pagination.size,
        keyword,
      });
      const data = res?.data;
      if (data) {
        setCourses(Array.isArray(data.content) ? data.content : Array.isArray(data) ? data : []);
        setPagination((prev) => ({
          ...prev,
          total: data.totalElements ?? data.total ?? 0,
        }));
      } else {
        setCourses(Array.isArray(res) ? res : []);
      }
    } catch (err) {
      message.error(err.message || '获取课程列表失败');
    } finally {
      setLoading(false);
    }
  }, [pagination.page, pagination.size, keyword]);

  useEffect(() => {
    fetchCourses();
  }, [fetchCourses]);

  const handleSearch = () => {
    setKeyword(searchInput.trim());
    setPagination((prev) => ({ ...prev, page: 1 }));
  };

  const handleDelete = async (courseId) => {
    try {
      await courseApi.deleteCourse(courseId);
      message.success('课程已归档');
      fetchCourses();
    } catch (err) {
      message.error(err.message || '删除失败');
    }
  };

  const displayedCourses = useMemo(() => {
    let list = [...courses];
    if (statusFilter !== 'all') {
      list = list.filter((c) => c.status === statusFilter);
    }
    if (sortBy === 'name') {
      list.sort((a, b) => (a.name || '').localeCompare(b.name || ''));
    } else if (sortBy === 'students') {
      list.sort((a, b) => (b.studentCount || 0) - (a.studentCount || 0));
    }
    return list;
  }, [courses, sortBy, statusFilter]);

  return (
    <div className="teacher-courses-page">
      <div className="page-header">
        <h1 className="page-title">我的课程</h1>
        <Space>
          <Button
            className="btn-refresh"
            icon={<ReloadOutlined />}
            onClick={fetchCourses}
            loading={loading}
          >
            刷新列表
          </Button>
          <Button
            className="btn-create"
            type="primary"
            icon={<PlusOutlined />}
            onClick={() => setCreateModalOpen(true)}
          >
            新建课程
          </Button>
        </Space>
      </div>

      <div className="toolbar-card">
        <div className="toolbar-title">
          <UnorderedListOutlined style={{ color: '#1677ff' }} />
          课程列表
        </div>
        <Space wrap>
          <Input
            placeholder="搜索课程..."
            prefix={<SearchOutlined style={{ color: '#bfbfbf' }} />}
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            onPressEnter={handleSearch}
            style={{ width: 220, borderRadius: 8 }}
            allowClear
            onClear={() => {
              setSearchInput('');
              setKeyword('');
              setPagination((prev) => ({ ...prev, page: 1 }));
            }}
          />
          <Select
            value={statusFilter}
            onChange={setStatusFilter}
            style={{ width: 120 }}
          >
            <Option value="all">全部状态</Option>
            <Option value="ACTIVE">进行中</Option>
            <Option value="PENDING">待开始</Option>
            <Option value="FINISHED">已结束</Option>
          </Select>
          <Select
            value={sortBy}
            onChange={setSortBy}
            style={{ width: 120 }}
          >
            {SORT_OPTIONS.map((o) => (
              <Option key={o.value} value={o.value}>{o.label}</Option>
            ))}
          </Select>
        </Space>
      </div>

      <Spin spinning={loading}>
        {displayedCourses.length === 0 && !loading ? (
          <EmptyState
            description="暂无课程，点击新建课程开始创建"
            actionText="新建课程"
            onAction={() => setCreateModalOpen(true)}
          />
        ) : (
          <>
            <Row gutter={[16, 16]}>
              {displayedCourses.map((course) => (
                <Col xs={24} sm={12} lg={8} xl={6} key={course.id}>
                  <CourseCard
                    course={course}
                    onEdit={() => navigate(`/teacher/courses/${course.id}/edit`)}
                    onDelete={() => handleDelete(course.id)}
                    onStudents={() => setStudentMgmtCourse(course)}
                    onAnalysis={() => navigate('/teacher/analytics', { state: { courseId: course.id } })}
                    onExam={() => navigate('/teacher/exams')}
                  />
                </Col>
              ))}
            </Row>

            {pagination.total > pagination.size && (
              <div className="pagination-wrap">
                <Pagination
                  current={pagination.page}
                  pageSize={pagination.size}
                  total={pagination.total}
                  showSizeChanger
                  showTotal={(total) => `共 ${total} 门课程`}
                  pageSizeOptions={[8, 12, 16, 24]}
                  onChange={(page, size) => setPagination((prev) => ({ ...prev, page, size }))}
                />
              </div>
            )}
          </>
        )}
      </Spin>

      <CreateCourseModal
        open={createModalOpen}
        onClose={() => setCreateModalOpen(false)}
        onSuccess={fetchCourses}
      />

      <StudentManagementModal
        open={Boolean(studentMgmtCourse)}
        course={studentMgmtCourse}
        onClose={() => setStudentMgmtCourse(null)}
      />
    </div>
  );
}
