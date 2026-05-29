import React, { useState, useEffect, useCallback } from 'react';
import {
  Row, Col, Card, Input, Select, Tag, Button, Table, Tabs, message, Typography, Space,
} from 'antd';
import {
  SearchOutlined, PlusOutlined, CheckOutlined, CloseOutlined, BookOutlined,
} from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import courseApi from '../../api/courseApi';
import userApi from '../../api/userApi';
import Loading from '../../components/common/Loading';
import EmptyState from '../../components/common/EmptyState';
import PageHeader from '../../components/common/PageHeader';
import { formatDate } from '../../utils/date';

const { Text } = Typography;

export default function CourseCenter() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [myCoursesLoading, setMyCoursesLoading] = useState(false);
  const [allCourses, setAllCourses] = useState([]);
  const [myCourses, setMyCourses] = useState([]);
  const [searchText, setSearchText] = useState('');
  const [categoryFilter, setCategoryFilter] = useState(undefined);
  const [semesterFilter, setSemesterFilter] = useState(undefined);
  const [categories, setCategories] = useState([]);
  const [semesters, setSemesters] = useState([]);
  const [joining, setJoining] = useState(new Set());
  const [activeTab, setActiveTab] = useState('browse');

  const fetchAllCourses = useCallback(async () => {
    setLoading(true);
    try {
      const params = {};
      if (searchText) params.search = searchText;
      if (categoryFilter) params.category = categoryFilter;
      if (semesterFilter) params.semester = semesterFilter;
      const res = await courseApi.getCourses(params);
      const data = Array.isArray(res.data) ? res.data : [];
      setAllCourses(data);
      // Extract filter options
      const cats = [...new Set(data.map((c) => c.category).filter(Boolean))];
      const sems = [...new Set(data.map((c) => c.semester).filter(Boolean))];
      setCategories(cats);
      setSemesters(sems);
    } catch {
      // handled by interceptor
    } finally {
      setLoading(false);
    }
  }, [searchText, categoryFilter, semesterFilter]);

  const fetchMyCourses = useCallback(async () => {
    if (!user?.userId) return;
    setMyCoursesLoading(true);
    try {
      const res = await userApi.getStudentCourses(user.userId);
      setMyCourses(Array.isArray(res.data) ? res.data : []);
    } catch {
      // handled
    } finally {
      setMyCoursesLoading(false);
    }
  }, [user?.userId]);

  useEffect(() => {
    if (activeTab === 'browse') {
      fetchAllCourses();
    } else {
      fetchMyCourses();
    }
  }, [activeTab, fetchAllCourses, fetchMyCourses]);

  const handleJoin = async (courseId) => {
    setJoining((prev) => new Set(prev).add(courseId));
    try {
      await courseApi.joinCourse(courseId);
      message.success('加入课程成功');
      fetchMyCourses();
    } catch {
      // handled by interceptor
    } finally {
      setJoining((prev) => {
        const next = new Set(prev);
        next.delete(courseId);
        return next;
      });
    }
  };

  const handleLeave = async (courseId) => {
    try {
      await courseApi.leaveCourse(courseId);
      message.success('已退出课程');
      fetchMyCourses();
    } catch {
      // handled
    }
  };

  const allColumns = [
    { title: '课程名称', dataIndex: 'courseName', key: 'courseName',
      render: (text, record) => (
        <a onClick={() => navigate(`/student/courses/${record.courseId}`)}>{text}</a>
      ),
    },
    { title: '分类', dataIndex: 'category', key: 'category', width: 100,
      render: (v) => v ? <Tag>{v}</Tag> : '-',
    },
    { title: '学期', dataIndex: 'semester', key: 'semester', width: 100,
      render: (v) => v || '-',
    },
    { title: '教师', dataIndex: 'teacherName', key: 'teacherName', width: 120, ellipsis: true },
    { title: '学生数', dataIndex: 'studentCount', key: 'studentCount', width: 80, align: 'center' },
    { title: '创建时间', dataIndex: 'createdAt', key: 'createdAt', width: 160, render: (v) => formatDate(v) },
    {
      title: '操作', key: 'action', width: 120,
      render: (_, record) => (
        record.joined
          ? <Tag icon={<CheckOutlined />} color="success">已加入</Tag>
          : (
            <Button
              type="primary"
              size="small"
              icon={<PlusOutlined />}
              loading={joining.has(record.courseId)}
              onClick={() => handleJoin(record.courseId)}
            >
              加入课程
            </Button>
          )
      ),
    },
  ];

  const myCourseColumns = [
    { title: '课程名称', dataIndex: 'courseName', key: 'courseName',
      render: (text, record) => (
        <a onClick={() => navigate(`/student/courses/${record.courseId}`)}>{text}</a>
      ),
    },
    { title: '分类', dataIndex: 'category', key: 'category', width: 100,
      render: (v) => v ? <Tag>{v}</Tag> : '-',
    },
    { title: '教师', dataIndex: 'teacherName', key: 'teacherName', width: 120, ellipsis: true },
    { title: '进度', dataIndex: 'progress', key: 'progress', width: 120,
      render: (val) => (
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <div style={{ flex: 1, background: '#f0f0f0', borderRadius: 4, height: 8 }}>
            <div style={{ width: `${val || 0}%`, background: '#1677ff', borderRadius: 4, height: 8 }} />
          </div>
          <Text type="secondary" style={{ fontSize: 12 }}>{val || 0}%</Text>
        </div>
      ),
    },
    {
      title: '操作', key: 'action', width: 160,
      render: (_, record) => (
        <Space>
          <Tag
            color="blue"
            style={{ cursor: 'pointer' }}
            onClick={() => navigate(`/student/courses/${record.courseId}`)}
          >
            <BookOutlined /> 学习
          </Tag>
          <Tag
            color="red"
            style={{ cursor: 'pointer' }}
            onClick={() => handleLeave(record.courseId)}
          >
            <CloseOutlined /> 退出
          </Tag>
        </Space>
      ),
    },
  ];

  const tabItems = [
    {
      key: 'browse',
      label: <span><SearchOutlined /> 浏览课程</span>,
      children: (
        <>
          <Row gutter={[12, 12]} style={{ marginBottom: 16 }}>
            <Col xs={24} sm={8}>
              <Input
                placeholder="搜索课程名称..."
                prefix={<SearchOutlined />}
                value={searchText}
                onChange={(e) => setSearchText(e.target.value)}
                allowClear
              />
            </Col>
            <Col xs={12} sm={6}>
              <Select
                placeholder="按分类筛选"
                value={categoryFilter}
                onChange={setCategoryFilter}
                allowClear
                style={{ width: '100%' }}
              >
                {categories.map((c) => (
                  <Select.Option key={c} value={c}>{c}</Select.Option>
                ))}
              </Select>
            </Col>
            <Col xs={12} sm={6}>
              <Select
                placeholder="按学期筛选"
                value={semesterFilter}
                onChange={setSemesterFilter}
                allowClear
                style={{ width: '100%' }}
              >
                {semesters.map((s) => (
                  <Select.Option key={s} value={s}>{s}</Select.Option>
                ))}
              </Select>
            </Col>
          </Row>
          <Table
            dataSource={allCourses}
            columns={allColumns}
            rowKey="courseId"
            loading={loading}
            pagination={{ pageSize: 10, showSizeChanger: true, showTotal: (t) => `共 ${t} 门课程` }}
          />
        </>
      ),
    },
    {
      key: 'my',
      label: <span><BookOutlined /> 我的课程</span>,
      children: (
        <Table
          dataSource={myCourses}
          columns={myCourseColumns}
          rowKey="courseId"
          loading={myCoursesLoading}
          pagination={{ pageSize: 10, showSizeChanger: true }}
          locale={{ emptyText: <EmptyState description="还没有加入任何课程" actionText="浏览课程" onAction={() => setActiveTab('browse')} /> }}
        />
      ),
    },
  ];

  return (
    <div>
      <PageHeader title="课程中心" subtitle="Browse and join courses" />
      <Card>
        <Tabs activeKey={activeTab} onChange={setActiveTab} items={tabItems} />
      </Card>
    </div>
  );
}
