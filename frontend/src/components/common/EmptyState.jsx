import React from 'react';
import { Empty, Button } from 'antd';

export default function EmptyState({
  description = '暂无数据',
  actionText,
  onAction,
  image = Empty.PRESENTED_IMAGE_SIMPLE,
}) {
  return (
    <div style={{
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center',
      padding: '60px 0',
      width: '100%',
    }}>
      <Empty
        image={image}
        description={description}
      >
        {actionText && (
          <Button type="primary" onClick={onAction}>
            {actionText}
          </Button>
        )}
      </Empty>
    </div>
  );
}
