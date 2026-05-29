import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Layout, Menu } from 'antd';
import {
  DashboardOutlined,
  FormOutlined,
  MessageOutlined,
  SafetyCertificateOutlined,
  CloudServerOutlined,
  SettingOutlined,
  BulbOutlined,
  TeamOutlined,
  PieChartOutlined,
  CloudUploadOutlined,
  ApartmentOutlined,
  NotificationOutlined,
  RocketOutlined,
  UnorderedListOutlined,
  EditOutlined,
  BarChartOutlined,
  CommentOutlined,
  PlusCircleOutlined,
  BookOutlined,
} from '@ant-design/icons';
import { useAuth } from '../../hooks/useAuth';
import { ROLES } from '../../utils/constants';
import './Sidebar.css';

const { Sider } = Layout;

const TEACHER_ROUTE_KEYS = [
  '/teacher/courses',
  '/teacher/knowledge-base',
  '/teacher/syllabus',
  '/teacher/announcements',
  '/teacher/exam-management',
  '/teacher/exams',
  '/teacher/grading',
  '/teacher/teaching-suggestions',
  '/teacher/analytics',
  '/teacher/messages/new',
  '/teacher/messages',
].sort((a, b) => b.length - a.length);

const TEACHER_MENU = [
  { key: '/teacher', icon: <DashboardOutlined />, label: '教学控制面板' },
  {
    key: 'prep',
    icon: <BulbOutlined />,
    label: '备课与设计',
    children: [
      { key: '/teacher/courses', icon: <UnorderedListOutlined />, label: '我的课程' },
      { key: '/teacher/knowledge-base', icon: <CloudUploadOutlined />, label: '构建课程知识库' },
      { key: '/teacher/syllabus', icon: <ApartmentOutlined />, label: '生成教学大纲' },
      { key: '/teacher/announcements', icon: <NotificationOutlined />, label: '发布通知' },
    ],
  },
  {
    key: 'assessment',
    icon: <EditOutlined />,
    label: '考核内容生成',
    children: [
      { key: '/teacher/exams', icon: <RocketOutlined />, label: '生成测评' },
      { key: '/teacher/exam-management', icon: <UnorderedListOutlined />, label: '测评管理' },
    ],
  },
  {
    key: 'analytics',
    icon: <PieChartOutlined />,
    label: '学情数据分析',
    children: [
      { key: '/teacher/grading', icon: <EditOutlined />, label: '成绩批改' },
      { key: '/teacher/analytics', icon: <BarChartOutlined />, label: '成绩分析' },
      { key: '/teacher/teaching-suggestions', icon: <BulbOutlined />, label: '教学改进建议' },
    ],
  },
  {
    key: 'communication',
    icon: <CommentOutlined />,
    label: '互动交流',
    children: [
      { key: '/teacher/messages', icon: <MessageOutlined />, label: '对话列表' },
      {
        key: '/teacher/messages/new',
        icon: <PlusCircleOutlined />,
        label: '新建对话',
        className: 'menu-new-chat',
      },
    ],
  },
];

const STUDENT_MENU = [
  { key: '/student', icon: <DashboardOutlined />, label: '学习控制面板' },
  { key: '/student/courses', icon: <BookOutlined />, label: '课程中心' },
  { key: '/student/exams', icon: <FormOutlined />, label: '考试中心' },
  { key: '/student/ai-assistant', icon: <BulbOutlined />, label: 'AI学习助手' },
  { key: '/student/grades', icon: <PieChartOutlined />, label: '成绩与错题本' },
  { key: '/student/messages', icon: <MessageOutlined />, label: '消息中心' },
];

const ADMIN_MENU = [
  { key: '/admin', icon: <DashboardOutlined />, label: '管理概览' },
  { key: '/admin/users', icon: <TeamOutlined />, label: '用户管理' },
  { key: '/admin/compliance', icon: <SafetyCertificateOutlined />, label: '合规与AI安全' },
  { key: '/admin/resources', icon: <CloudServerOutlined />, label: '课件资源管理' },
  { key: '/admin/dashboard', icon: <PieChartOutlined />, label: '系统大屏' },
  { key: '/admin/prompts', icon: <SettingOutlined />, label: '提示词模板' },
];

function getMenuByRole(role) {
  switch (role) {
    case ROLES.TEACHER: return TEACHER_MENU;
    case ROLES.STUDENT: return STUDENT_MENU;
    case ROLES.ADMIN: return ADMIN_MENU;
    default: return [];
  }
}

function getTeacherSelectedKey(pathname) {
  if (pathname === '/teacher' || pathname === '/teacher/') return '/teacher';
  const match = TEACHER_ROUTE_KEYS.find((key) => pathname.startsWith(key));
  return match || '/teacher';
}

function getTeacherOpenKeys(pathname) {
  const keys = [];
  if (['/teacher/courses', '/teacher/knowledge-base', '/teacher/syllabus', '/teacher/announcements']
    .some((p) => pathname.startsWith(p))) {
    keys.push('prep');
  }
  if (['/teacher/exams', '/teacher/exam-management'].some((p) => pathname.startsWith(p))) {
    keys.push('assessment');
  }
  if (['/teacher/grading', '/teacher/analytics', '/teacher/teaching-suggestions']
    .some((p) => pathname.startsWith(p))) {
    keys.push('analytics');
  }
  if (pathname.startsWith('/teacher/messages')) {
    keys.push('communication');
  }
  return keys;
}

function getFlatSelectedKey(menuItems, pathname) {
  const keys = menuItems.map((item) => item.key);
  return keys
    .filter((key) => pathname.startsWith(key))
    .sort((a, b) => b.length - a.length)[0] || menuItems[0]?.key;
}

export default function Sidebar({ collapsed, onCollapse }) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const isTeacher = user?.role === ROLES.TEACHER;

  const menuItems = getMenuByRole(user?.role);

  const selectedKey = useMemo(() => {
    if (isTeacher) return getTeacherSelectedKey(location.pathname);
    return getFlatSelectedKey(menuItems, location.pathname);
  }, [isTeacher, location.pathname, menuItems]);

  const [openKeys, setOpenKeys] = useState(() => (
    isTeacher ? getTeacherOpenKeys(location.pathname) : []
  ));

  useEffect(() => {
    if (isTeacher) {
      setOpenKeys(getTeacherOpenKeys(location.pathname));
    }
  }, [isTeacher, location.pathname]);

  const handleOpenChange = (keys) => {
    if (isTeacher) setOpenKeys(keys);
  };

  return (
    <Sider
      collapsible
      collapsed={collapsed}
      onCollapse={onCollapse}
      width={240}
      className={isTeacher ? 'teacher-sidebar' : undefined}
      style={{
        overflow: 'auto',
        height: '100vh',
        position: 'fixed',
        left: 0,
        top: 0,
        bottom: 0,
        background: isTeacher ? '#2d2d44' : '#fff',
        borderRight: isTeacher ? 'none' : '1px solid #f0f0f0',
      }}
    >
      {isTeacher ? (
        <div className="sidebar-brand">{collapsed ? '教师' : '教师端'}</div>
      ) : (
        <div style={{
          height: 64,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          borderBottom: '1px solid #f0f0f0',
        }}
        >
          <h2 style={{
            fontSize: collapsed ? 16 : 18,
            fontWeight: 700,
            color: '#1677ff',
            margin: 0,
            whiteSpace: 'nowrap',
            overflow: 'hidden',
          }}
          >
            {collapsed ? 'SE' : 'SmartEdu'}
          </h2>
        </div>
      )}
      <Menu
        mode="inline"
        theme={isTeacher ? 'dark' : 'light'}
        selectedKeys={[selectedKey]}
        openKeys={isTeacher ? openKeys : undefined}
        onOpenChange={handleOpenChange}
        items={menuItems}
        onClick={({ key }) => {
          if (!['prep', 'assessment', 'analytics', 'communication'].includes(key)) {
            navigate(key);
          }
        }}
        className={isTeacher ? 'teacher-menu' : undefined}
        style={{ borderRight: 'none', marginTop: isTeacher ? 0 : 4 }}
      />
    </Sider>
  );
}
