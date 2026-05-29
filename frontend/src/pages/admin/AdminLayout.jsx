import React from 'react';
import { Outlet, useNavigate, useLocation } from 'react-router-dom';
import { Dropdown, Space } from 'antd';
import { TeamOutlined, FileTextOutlined, DashboardOutlined, LogoutOutlined, UserOutlined, BookOutlined, SafetyCertificateOutlined, SettingOutlined } from '@ant-design/icons';
import { useAuth } from '../../hooks/useAuth';
import './AdminLayout.css';

const menuItems = [
  { key: '/admin/users', icon: <TeamOutlined />, label: '用户管理' },
  { key: '/admin/resources', icon: <FileTextOutlined />, label: '课件资源管理' },
  { key: '/admin/dashboard', icon: <DashboardOutlined />, label: '大屏概览' },
  { key: '/admin/compliance', icon: <SafetyCertificateOutlined />, label: '合规监控' },
  { key: '/admin/prompts', icon: <SettingOutlined />, label: '提示词管理' },
];

export default function AdminLayout() {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, logout } = useAuth();

  const currentPath = location.pathname === '/admin'
    ? '/admin/users'
    : location.pathname;

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const userDropdownItems = [
    { key: 'profile', icon: <UserOutlined />, label: '个人信息' },
    { type: 'divider' },
    { key: 'logout', icon: <LogoutOutlined />, label: '退出登录', onClick: handleLogout },
  ];

  return (
    <div className="admin-layout">
      {/* Sidebar */}
      <aside className="admin-sidebar">
        <div className="admin-sidebar-logo">
          <div className="logo-icon">
            <BookOutlined />
          </div>
          <span className="logo-text">智襄 SmartEdu</span>
        </div>

        <div className="admin-sidebar-section">管理端</div>

        <ul className="admin-sidebar-menu">
          {menuItems.map(item => (
            <li key={item.key}>
              <a
                className={currentPath.startsWith(item.key) ? 'active' : ''}
                onClick={() => navigate(item.key)}
              >
                <span className="menu-icon">{item.icon}</span>
                {item.label}
              </a>
            </li>
          ))}
        </ul>
      </aside>

      {/* Main */}
      <div className="admin-main">
        <header className="admin-topbar">
          <div className="admin-topbar-left">
            <h2>
              {menuItems.find(m => currentPath.startsWith(m.key))?.label || '管理端'}
            </h2>
          </div>
          <Dropdown menu={{ items: userDropdownItems }} placement="bottomRight">
            <div className="admin-topbar-right">
              <div className="admin-avatar">
                {(user?.username || 'A')[0].toUpperCase()}
              </div>
              <span className="admin-name">{user?.username || 'admin'}</span>
            </div>
          </Dropdown>
        </header>

        <div className="admin-content">
          <Outlet />
        </div>

        <div className="admin-footer">
          © 2025 智襄SmartEdu·教学实训智能软件 | 基于DeepSeek大模型
        </div>
      </div>
    </div>
  );
}
