import React from 'react';
import ReactEChartsCore from 'echarts-for-react';

export default function BarChart({
  xAxisData = [],
  seriesData = [],
  title,
  height = 300,
  colors = ['#1677ff'],
  showLegend = false,
  formatType, // 'value' | 'percent'
}) {
  const option = {
    tooltip: {
      trigger: 'axis',
      axisPointer: { type: 'shadow' },
      formatter: (params) => {
        const p = params[0];
        let value = p.value;
        if (formatType === 'percent') {
          value = `${value}%`;
        }
        return `${p.name}: ${value}`;
      },
    },
    grid: { left: 60, right: 20, top: title ? 50 : 20, bottom: 30 },
    xAxis: {
      type: 'category',
      data: xAxisData,
      axisLabel: { fontSize: 12 },
    },
    yAxis: {
      type: 'value',
      axisLabel: {
        formatter: formatType === 'percent' ? '{value}%' : '{value}',
      },
    },
    series: [
      {
        type: 'bar',
        data: seriesData,
        itemStyle: {
          borderRadius: [4, 4, 0, 0],
          color: colors[0],
        },
        barMaxWidth: 48,
      },
    ],
    ...(title ? {
      title: {
        text: title,
        left: 'center',
        textStyle: { fontSize: 14, fontWeight: 600 },
      },
    } : {}),
    ...(showLegend ? { legend: { bottom: 0 } } : {}),
  };

  return <ReactEChartsCore option={option} style={{ height }} />;
}

export function GroupedBarChart({
  xAxisData = [],
  series = [],
  title,
  height = 300,
}) {
  const option = {
    tooltip: {
      trigger: 'axis',
      axisPointer: { type: 'shadow' },
    },
    legend: { bottom: 0 },
    grid: { left: 60, right: 20, top: title ? 50 : 20, bottom: 40 },
    xAxis: {
      type: 'category',
      data: xAxisData,
    },
    yAxis: {
      type: 'value',
    },
    series: series.map((s, i) => ({
      type: 'bar',
      barMaxWidth: 28,
      ...s,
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
