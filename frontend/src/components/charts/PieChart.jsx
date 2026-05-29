import React from 'react';
import ReactEChartsCore from 'echarts-for-react';

export default function PieChart({
  data = [],
  title,
  height = 300,
  showLegend = true,
  roseType = false,
}) {
  const option = {
    tooltip: {
      trigger: 'item',
      formatter: '{b}: {c} ({d}%)',
    },
    legend: showLegend ? {
      bottom: 0,
      type: 'scroll',
    } : { show: false },
    series: [
      {
        type: 'pie',
        radius: roseType ? ['15%', '55%'] : '55%',
        center: ['50%', '50%'],
        roseType: roseType ? 'area' : undefined,
        data,
        label: {
          formatter: '{b}: {d}%',
        },
        emphasis: {
          itemStyle: {
            shadowBlur: 10,
            shadowOffsetX: 0,
            shadowColor: 'rgba(0, 0, 0, 0.5)',
          },
        },
      },
    ],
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
