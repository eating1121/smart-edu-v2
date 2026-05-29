import React, { useEffect, useState } from 'react';
import {
  Modal, Form, Input, Button, Avatar, Space, message,
} from 'antd';
import {
  UserOutlined, IdcardOutlined, MailOutlined, PhoneOutlined,
  KeyOutlined, CloseOutlined, SaveOutlined,
} from '@ant-design/icons';
import userApi from '../../api/userApi';
import { useAuth } from '../../hooks/useAuth';
import './AppHeader.css';

const AVATAR_KEY_PREFIX = 'smartedu_avatar_';
const PHONE_KEY_PREFIX = 'smartedu_phone_';

function getPasswordStrength(password) {
  if (!password) return { label: '', level: '' };
  let score = 0;
  if (password.length >= 6) score += 1;
  if (password.length >= 10) score += 1;
  if (/[A-Z]/.test(password) && /[a-z]/.test(password)) score += 1;
  if (/\d/.test(password)) score += 1;
  if (/[^A-Za-z0-9]/.test(password)) score += 1;
  if (score <= 2) return { label: '弱', level: 'weak' };
  if (score <= 3) return { label: '中', level: 'medium' };
  return { label: '强', level: 'strong' };
}

export default function UserProfileModal({ open, onClose }) {
  const { user, updateProfile } = useAuth();
  const [form] = Form.useForm();
  const [saving, setSaving] = useState(false);
  const [avatarUrl, setAvatarUrl] = useState(null);
  const [newPassword, setNewPassword] = useState('');

  const strength = getPasswordStrength(newPassword);

  useEffect(() => {
    if (!open || !user?.userId) return;

    const loadProfile = async () => {
      try {
        const res = await userApi.getUser(user.userId);
        const data = res?.data || res;
        form.setFieldsValue({
          username: data.username || user.username,
          name: data.name || '',
          email: data.email || '',
          phone: localStorage.getItem(`${PHONE_KEY_PREFIX}${user.userId}`) || '',
        });
      } catch {
        form.setFieldsValue({
          username: user.username,
          name: user.name || '',
          email: user.email || '',
          phone: localStorage.getItem(`${PHONE_KEY_PREFIX}${user.userId}`) || '',
        });
      }
      setAvatarUrl(localStorage.getItem(`${AVATAR_KEY_PREFIX}${user.userId}`));
    };

    loadProfile();
    setNewPassword('');
  }, [open, user, form]);

  const handleAvatarChange = () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/*';
    input.onchange = (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      if (file.size > 2 * 1024 * 1024) {
        message.warning('头像文件不能超过 2MB');
        return;
      }
      const reader = new FileReader();
      reader.onload = () => {
        const url = reader.result;
        setAvatarUrl(url);
        localStorage.setItem(`${AVATAR_KEY_PREFIX}${user.userId}`, url);
        message.success('头像已更新');
      };
      reader.readAsDataURL(file);
    };
    input.click();
  };

  const handleAvatarDelete = () => {
    setAvatarUrl(null);
    localStorage.removeItem(`${AVATAR_KEY_PREFIX}${user.userId}`);
    message.success('头像已删除');
  };

  const handleSave = async () => {
    try {
      const values = await form.validateFields();
      setSaving(true);

      const payload = {
        name: values.name,
        email: values.email || null,
      };

      if (values.newPassword) {
        if (values.newPassword !== values.confirmPassword) {
          message.error('两次输入的新密码不一致');
          return;
        }
        if (!values.currentPassword) {
          message.error('修改密码请输入当前密码');
          return;
        }
        payload.password = values.newPassword;
        payload.currentPassword = values.currentPassword;
      }

      await updateProfile(payload);
      localStorage.setItem(`${PHONE_KEY_PREFIX}${user.userId}`, values.phone || '');
      message.success('个人信息已保存');
      onClose();
    } catch (err) {
      if (err.errorFields) return;
      message.error(err.message || '保存失败');
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal
      title={(
        <div className="modal-title-wrap">
          <UserOutlined />
          编辑个人信息
        </div>
      )}
      open={open}
      onCancel={onClose}
      width={520}
      className="user-profile-modal"
      destroyOnClose
      footer={(
        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
          <Button icon={<CloseOutlined />} onClick={onClose}>
            取消
          </Button>
          <Button type="primary" icon={<SaveOutlined />} loading={saving} onClick={handleSave}>
            保存修改
          </Button>
        </div>
      )}
    >
      <div className="avatar-section">
        <Avatar size={72} src={avatarUrl} icon={<UserOutlined />} />
        <Space>
          <Button type="primary" size="small" onClick={handleAvatarChange}>
            更换头像
          </Button>
          <Button size="small" onClick={handleAvatarDelete} disabled={!avatarUrl}>
            删除头像
          </Button>
        </Space>
      </div>

      <Form form={form} layout="vertical" requiredMark={false}>
        <Form.Item label={<span className="field-label"><UserOutlined /> 用户名</span>} name="username">
          <Input disabled />
        </Form.Item>

        <Form.Item
          label={<span className="field-label"><IdcardOutlined /> 真实姓名 <span style={{ color: '#ff4d4f' }}>*</span></span>}
          name="name"
          rules={[{ required: true, message: '请输入真实姓名' }]}
        >
          <Input placeholder="请输入真实姓名" />
        </Form.Item>

        <Form.Item label={<span className="field-label"><MailOutlined /> 邮箱</span>} name="email">
          <Input placeholder="请输入邮箱" type="email" />
        </Form.Item>

        <Form.Item label={<span className="field-label"><PhoneOutlined /> 手机号</span>} name="phone">
          <Input placeholder="请输入手机号" />
        </Form.Item>

        <div className="field-label" style={{ marginBottom: 12 }}>
          <KeyOutlined /> 修改密码
        </div>
        <Form.Item name="currentPassword">
          <Input.Password placeholder="请输入当前密码" />
        </Form.Item>
        <Form.Item name="newPassword">
          <Input.Password
            placeholder="请输入新密码（可选）"
            onChange={(e) => setNewPassword(e.target.value)}
          />
        </Form.Item>
        {newPassword && (
          <div className={`password-strength ${strength.level}`}>
            密码强度：{strength.label}
          </div>
        )}
        <Form.Item name="confirmPassword" style={{ marginTop: 12 }}>
          <Input.Password placeholder="确认新密码" />
        </Form.Item>
      </Form>
    </Modal>
  );
}

export function getUserAvatarUrl(userId) {
  if (!userId) return null;
  return localStorage.getItem(`${AVATAR_KEY_PREFIX}${userId}`);
}

export function getUserDisplayName(user) {
  return user?.name || user?.username || '用户';
}
