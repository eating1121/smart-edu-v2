import React from 'react';
import { Typography } from 'antd';

const { Title, Text } = Typography;

export default function PageHeader({ title, subtitle, extra, style }) {
  return (
    <div className="page-header" style={{
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'flex-start',
      ...style,
    }}>
      <div>
        <Title level={4} style={{ margin: 0 }}>{title}</Title>
        {subtitle && <Text type="secondary">{subtitle}</Text>}
      </div>
      {extra && <div>{extra}</div>}
    </div>
  );
}
