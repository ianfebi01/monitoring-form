'use client';

import React from 'react';
import ReactECharts from 'echarts-for-react';

interface MaterialUsageChartProps {
  data?: { name: string; quantity: number }[];
}

export default function MaterialUsageChart( { data = [] }: MaterialUsageChartProps ) {
  const materials = data.length
    ? data.map( ( d ) => d.name ).reverse()
    : ['MCB 10A', 'KABEL SR 2X10 MM', 'JOIN SLIP 16-16 AL', 'NH FUSE 63A', 'CCOH 16-16'].reverse();

  const quantities = data.length
    ? data.map( ( d ) => d.quantity ).reverse()
    : [34, 28, 22, 18, 14].reverse();

  const option = {
    backgroundColor : 'transparent',
    tooltip         : {
      trigger         : 'axis',
      axisPointer     : { type : 'shadow' },
      backgroundColor : '#14213d',
      borderColor     : '#1f3a68',
      textStyle       : { color : '#ffffff', fontSize : 12 },
    },
    grid : {
      top          : '5%',
      left         : '3%',
      right        : '8%',
      bottom       : '3%',
      containLabel : true,
    },
    xAxis : {
      type      : 'value',
      axisLine  : { show : false },
      splitLine : { lineStyle : { color : '#f4f6fb' } },
      axisLabel : { color : '#1f3a68', fontSize : 11 },
    },
    yAxis : {
      type      : 'category',
      data      : materials,
      axisLine  : { lineStyle : { color : '#3b5b92' } },
      axisLabel : { color : '#14213d', fontSize : 11, fontWeight : 'medium' },
    },
    series : [
      {
        name      : 'Quantity Used',
        type      : 'bar',
        barWidth  : '50%',
        itemStyle : {
          color : {
            type       : 'linear',
            x          : 0,
            y          : 0,
            x2         : 1,
            y2         : 0,
            colorStops : [
              { offset : 0, color : '#1f3a68' },
              { offset : 1, color : '#3b5b92' },
            ],
          },
          borderRadius : [0, 6, 6, 0],
        },
        data : quantities,
      },
    ],
  };

  return <ReactECharts option={option}
    style={{ height : '300px', width : '100%' }}
         />;
}
