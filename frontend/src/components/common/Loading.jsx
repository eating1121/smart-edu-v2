import React from 'react';
import { Spin } from 'antd';

export default function Loading({ tip = '加载中...', fullScreen = false }) {
  if (fullScreen) {
    return (
      <div style={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        height: '100vh',
        width: '100%',
      }}>
        <Spin size="large" tip={tip} />
      </div>
    );
  }

  return (
    <div style={{
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center',
      padding: '80px 0',
      width: '100%',
    }}>
      <Spin size="large" tip={tip} />
    </div>
  );
}
