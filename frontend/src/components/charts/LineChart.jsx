import React from 'react';
import ReactEChartsCore from 'echarts-for-react';

export default function LineChart({
  xAxisData = [],
  series = [],
  title,
  height = 300,
  smooth = true,
  areaStyle = false,
}) {
  const option = {
    tooltip: {
      trigger: 'axis',
    },
    legend: {
      bottom: 0,
      ...(series.length <= 1 ? { show: false } : {}),
    },
    grid: { left: 60, right: 20, top: title ? 50 : 20, bottom: series.length > 1 ? 40 : 30 },
    xAxis: {
      type: 'category',
      data: xAxisData,
      boundaryGap: false,
    },
    yAxis: {
      type: 'value',
    },
    series: series.map((s) => ({
      type: 'line',
      smooth,
      symbol: 'circle',
      symbolSize: 6,
      lineStyle: { width: 2 },
      ...s,
      ...(areaStyle ? {
        areaStyle: {
          color: {
            type: 'linear',
            x: 0, y: 0, x2: 0, y2: 1,
            colorStops: [
              { offset: 0, color: 'rgba(22,119,255,0.25)' },
              { offset: 1, color: 'rgba(22,119,255,0.02)' },
            ],
          },
        },
      } : {}),
    })),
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
