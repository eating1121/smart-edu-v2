import React from 'react';
import { Layout, Dropdown, Avatar, Space, Badge, Button } from 'antd';
import {
  MenuFoldOutlined,
  MenuUnfoldOutlined,
  UserOutlined,
  LogoutOutlined,
  BellOutlined,
} from '@ant-design/icons';
import { useAuth } from '../../hooks/useAuth';
import { ROLE_LABELS } from '../../utils/constants';

const { Header } = Layout;

export default function AppHeader({ collapsed, onToggle }) {
  const { user, logout } = useAuth();

  const dropdownItems = {
    items: [
      {
        key: 'role',
        label: `${ROLE_LABELS[user?.role] || '用户'}: ${user?.username || ''}`,
        disabled: true,
      },
      { type: 'divider' },
      {
        key: 'logout',
        icon: <LogoutOutlined />,
        label: '退出登录',
        danger: true,
        onClick: logout,
      },
    ],
  };

  return (
    <Header style={{
      padding: '0 24px',
      background: '#fff',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      borderBottom: '1px solid #f0f0f0',
      height: 64,
      position: 'sticky',
      top: 0,
      zIndex: 10,
    }}>
      <Button
        type="text"
        icon={collapsed ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />}
        onClick={onToggle}
        style={{ fontSize: 16, width: 40, height: 40 }}
      />

      <Space size={24}>
        <Badge count={3} size="small">
          <BellOutlined style={{ fontSize: 18, cursor: 'pointer' }} />
        </Badge>

        <Dropdown menu={dropdownItems} placement="bottomRight">
          <Space style={{ cursor: 'pointer' }}>
            <Avatar icon={<UserOutlined />} style={{ backgroundColor: '#1677ff' }} />
            <span style={{ fontSize: 14 }}>{user?.username || '用户'}</span>
          </Space>
        </Dropdown>
      </Space>
    </Header>
  );
}
