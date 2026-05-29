import React from 'react';
import ReactEChartsCore from 'echarts-for-react';

export default function RadarChart({
  indicators = [], // [{ name, max }]
  data = [], // [{ name, value }]
  title,
  height = 350,
}) {
  const option = {
    tooltip: {
      trigger: 'item',
    },
    legend: {
      bottom: 0,
      data: data.map((d) => d.name),
    },
    radar: {
      indicator: indicators,
      radius: '60%',
      shape: 'polygon',
      splitArea: {
        areaStyle: {
          color: ['rgba(22,119,255,0.02)', 'rgba(22,119,255,0.05)'],
        },
      },
      axisLine: {
        lineStyle: { color: 'rgba(0,0,0,0.15)' },
      },
    },
    series: [{
      type: 'radar',
      data: data.map((d) => ({
        value: d.value,
        name: d.name,
        areaStyle: { opacity: 0.1 },
        lineStyle: { width: 2 },
      })),
    }],
    ...(title ? {
      title: {
        text: title,
        left: 'center',
        textStyle: { fontSize: 14, fontWeight: 600 },
      },
    } : {}),
  };

  return <ReactEChartsCore option={option} style={{ height }} />;
}
