import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Layout, Menu } from 'antd';
import {
  DashboardOutlined,
  BookOutlined,
  FileTextOutlined,
  FormOutlined,
  ExperimentOutlined,
  MessageOutlined,
  UserOutlined,
  SafetyCertificateOutlined,
  CloudServerOutlined,
  AppstoreOutlined,
  SettingOutlined,
  BulbOutlined,
  TeamOutlined,
  AlertOutlined,
  PieChartOutlined,
} from '@ant-design/icons';
import { useAuth } from '../../hooks/useAuth';
import { ROLES } from '../../utils/constants';

const { Sider } = Layout;

const TEACHER_MENU = [
  { key: '/teacher', icon: <DashboardOutlined />, label: '教学控制面板' },
  { key: '/teacher/courses', icon: <BookOutlined />, label: '课程管理' },
  { key: '/teacher/knowledge-base', icon: <ExperimentOutlined />, label: '知识库构建' },
  { key: '/teacher/syllabus', icon: <FileTextOutlined />, label: '智能大纲生成' },
  { key: '/teacher/exams', icon: <FormOutlined />, label: '考试管理' },
  { key: '/teacher/grading', icon: <AppstoreOutlined />, label: '智能批改' },
  { key: '/teacher/analytics', icon: <PieChartOutlined />, label: '学情分析' },
  { key: '/teacher/announcements', icon: <MessageOutlined />, label: '公告管理' },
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

const getMenuByRole = (role) => {
  switch (role) {
    case ROLES.TEACHER: return TEACHER_MENU;
    case ROLES.STUDENT: return STUDENT_MENU;
    case ROLES.ADMIN: return ADMIN_MENU;
    default: return [];
  }
};

export default function Sidebar({ collapsed, onCollapse }) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const menuItems = getMenuByRole(user?.role);

  // Determine selected key - match the current path prefix
  const selectedKey = menuItems
    .map((item) => item.key)
    .filter((key) => location.pathname.startsWith(key))
    .sort((a, b) => b.length - a.length)[0] || menuItems[0]?.key;

  return (
    <Sider
      collapsible
      collapsed={collapsed}
      onCollapse={onCollapse}
      width={220}
      style={{
        overflow: 'auto',
        height: '100vh',
        position: 'fixed',
        left: 0,
        top: 0,
        bottom: 0,
        background: '#fff',
        borderRight: '1px solid #f0f0f0',
      }}
    >
      <div style={{
        height: 64,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        borderBottom: '1px solid #f0f0f0',
      }}>
        <h2 style={{
          fontSize: collapsed ? 16 : 18,
          fontWeight: 700,
          color: '#1677ff',
          margin: 0,
          whiteSpace: 'nowrap',
          overflow: 'hidden',
        }}>
          {collapsed ? 'SE' : 'SmartEdu'}
        </h2>
      </div>
      <Menu
        mode="inline"
        selectedKeys={[selectedKey]}
        items={menuItems}
        onClick={({ key }) => navigate(key)}
        style={{ borderRight: 'none', marginTop: 4 }}
      />
    </Sider>
  );
}
