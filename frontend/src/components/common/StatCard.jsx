import React from 'react';
import { Card, Spin } from 'antd';
import { ArrowUpOutlined, ArrowDownOutlined } from '@ant-design/icons';

export default function StatCard({
  title,
  value,
  prefix,
  suffix,
  icon,
  trend,
  trendValue,
  color = '#1677ff',
  loading = false,
  onClick,
}) {
  return (
    <Card
      hoverable={!!onClick}
      className="dashboard-stat-card"
      onClick={onClick}
      style={{ cursor: onClick ? 'pointer' : 'default' }}
    >
      <Spin spinning={loading}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: 14, color: '#666', marginBottom: 8 }}>{title}</div>
            <div style={{ fontSize: 28, fontWeight: 600, color: '#1a1a1a' }}>
              {prefix}{value}{suffix}
            </div>
            {trend !== undefined && (
              <div style={{ fontSize: 13, marginTop: 8 }}>
                <span style={{ color: trend >= 0 ? '#52c41a' : '#ff4d4f' }}>
                  {trend >= 0 ? <ArrowUpOutlined /> : <ArrowDownOutlined />}
                  {' '}{Math.abs(trend)}%
                </span>
                <span style={{ color: '#999', marginLeft: 4 }}>{trendValue || '较上月'}</span>
              </div>
            )}
          </div>
          {icon && (
            <div style={{
              width: 48,
              height: 48,
              borderRadius: 12,
              backgroundColor: `${color}15`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: 24,
              color,
              flexShrink: 0,
            }}>
              {icon}
            </div>
          )}
        </div>
      </Spin>
    </Card>
  );
}
