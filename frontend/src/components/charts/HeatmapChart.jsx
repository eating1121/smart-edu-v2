import React from 'react';
import ReactEChartsCore from 'echarts-for-react';

export default function HeatmapChart({
  xData = [], // Knowledge points (horizontal)
  yData = [], // Exams (vertical)
  data = [],  // [[xIndex, yIndex, value], ...]
  title,
  height = 400,
}) {
  const option = {
    tooltip: {
      trigger: 'item',
      formatter: (params) => {
        const xLabel = xData[params.value[0]] || '';
        const yLabel = yData[params.value[1]] || '';
        return `${yLabel}<br/>${xLabel}: ${params.value[2]}%`;
      },
    },
    grid: {
      left: 100,
      right: 40,
      top: title ? 50 : 20,
      bottom: 60,
    },
    xAxis: {
      type: 'category',
      data: xData,
      splitArea: { show: true },
      axisLabel: { rotate: 30, fontSize: 11 },
    },
    yAxis: {
      type: 'category',
      data: yData,
      splitArea: { show: true },
    },
    visualMap: {
      min: 0,
      max: 100,
      calculable: true,
      orient: 'horizontal',
      left: 'center',
      bottom: 0,
      inRange: {
        color: ['#ff4d4f', '#faad14', '#52c41a'],
      },
      text: ['高', '低'],
      textStyle: { fontSize: 12 },
    },
    series: [{
      type: 'heatmap',
      data,
      label: {
        show: true,
        formatter: (params) => `${params.value[2]}%`,
        fontSize: 10,
      },
      emphasis: {
        itemStyle: { shadowBlur: 10, shadowColor: 'rgba(0,0,0,0.3)' },
      },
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
