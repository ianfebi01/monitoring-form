'use client';

import React from 'react';
import ReactECharts from 'echarts-for-react';

interface SubmissionsChartProps {
  data?: { date_str: string; count: number }[];
}

export default function SubmissionsChart( { data = [] }: SubmissionsChartProps ) {
  const dates = data.map( ( d ) => d.date_str );
  const counts = data.map( ( d ) => d.count );

  const option = {
    backgroundColor : 'transparent',
    tooltip         : {
      trigger         : 'axis',
      backgroundColor : '#14213d',
      borderColor     : '#1f3a68',
      textStyle       : { color : '#ffffff', fontSize : 12 },
    },
    grid : {
      top          : '12%',
      left         : '3%',
      right        : '4%',
      bottom       : '3%',
      containLabel : true,
    },
    xAxis : {
      type        : 'category',
      boundaryGap : false,
      data        : dates.length ? dates : ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
      axisLine    : { lineStyle : { color : '#3b5b92' } },
      axisLabel   : { color : '#1f3a68', fontSize : 11 },
    },
    yAxis : {
      type      : 'value',
      axisLine  : { show : false },
      splitLine : { lineStyle : { color : '#f4f6fb' } },
      axisLabel : { color : '#1f3a68', fontSize : 11 },
    },
    series : [
      {
        name       : 'Reports Submitted',
        type       : 'line',
        smooth     : true,
        symbolSize : 6,
        itemStyle  : { color : '#14213d' },
        areaStyle  : {
          color : {
            type       : 'linear',
            x          : 0,
            y          : 0,
            x2         : 0,
            y2         : 1,
            colorStops : [
              { offset : 0, color : 'rgba(20, 33, 61, 0.35)' },
              { offset : 1, color : 'rgba(20, 33, 61, 0.0)' },
            ],
          },
        },
        data : counts.length ? counts : [4, 8, 12, 7, 15, 10, 18],
      },
    ],
  };

  return <ReactECharts option={option}
    style={{ height : '300px', width : '100%' }}
         />;
}
