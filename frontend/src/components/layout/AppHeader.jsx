import React, { useState, useEffect } from 'react';
import { Layout, Dropdown, Avatar, Space, Badge, Button, Modal, message } from 'antd';
import {
  MenuFoldOutlined,
  MenuUnfoldOutlined,
  UserOutlined,
  LogoutOutlined,
  BellOutlined,
  DownOutlined,
  EditOutlined,
  UserDeleteOutlined,
} from '@ant-design/icons';
import { useAuth } from '../../hooks/useAuth';
import UserProfileModal, { getUserAvatarUrl, getUserDisplayName } from './UserProfileModal';
import './AppHeader.css';

const { Header } = Layout;

export default function AppHeader({ collapsed, onToggle }) {
  const { user, logout, deactivateAccount, refreshUser } = useAuth();
  const [profileOpen, setProfileOpen] = useState(false);
  const [avatarUrl, setAvatarUrl] = useState(null);

  useEffect(() => {
    if (user?.userId) {
      refreshUser();
      setAvatarUrl(getUserAvatarUrl(user.userId));
    }
  }, [user?.userId, refreshUser]);

  const handleDeactivate = () => {
    Modal.confirm({
      title: '确认注销账户？',
      content: '注销后账号将被禁用，您将无法再登录系统。此操作可联系管理员恢复。',
      okText: '确认注销',
      okType: 'danger',
      cancelText: '取消',
      onOk: async () => {
        try {
          await deactivateAccount();
          message.success('账户已注销');
        } catch (err) {
          message.error(err.message || '注销失败');
        }
      },
    });
  };

  const dropdownItems = {
    className: 'app-header-dropdown',
    items: [
      {
        key: 'edit-profile',
        icon: <EditOutlined style={{ color: '#1677ff' }} />,
        label: <span style={{ color: '#1677ff' }}>编辑个人信息</span>,
        onClick: () => setProfileOpen(true),
      },
      { type: 'divider' },
      {
        key: 'deactivate',
        icon: <UserDeleteOutlined style={{ color: '#fa8c16' }} />,
        label: <span style={{ color: '#fa8c16' }}>注销账户</span>,
        onClick: handleDeactivate,
      },
      { type: 'divider' },
      {
        key: 'logout',
        icon: <LogoutOutlined style={{ color: '#1677ff' }} />,
        label: <span style={{ color: '#1677ff' }}>退出登录</span>,
        onClick: logout,
      },
    ],
  };

  return (
    <>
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
      }}
      >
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

          <Dropdown menu={dropdownItems} placement="bottomRight" trigger={['click']}>
            <Space className="app-header-profile" size={8}>
              <Avatar
                src={avatarUrl}
                icon={<UserOutlined />}
                style={{ backgroundColor: '#1677ff' }}
              />
              <span className="profile-name">{getUserDisplayName(user)}</span>
              <DownOutlined style={{ fontSize: 10, color: '#1677ff' }} />
            </Space>
          </Dropdown>
        </Space>
      </Header>

      <UserProfileModal
        open={profileOpen}
        onClose={() => {
          setProfileOpen(false);
          if (user?.userId) {
            setAvatarUrl(getUserAvatarUrl(user.userId));
          }
        }}
      />
    </>
  );
}
