'use client';

import React from 'react';
import ReactECharts from 'echarts-for-react';

interface ShiftDistributionChartProps {
  data?: { shift: string; count: number }[];
}

export default function ShiftDistributionChart( { data = [] }: ShiftDistributionChartProps ) {
  const chartData = data.length
    ? data.map( ( d ) => ( { name : d.shift, value : d.count } ) )
    : [
      { name : 'Pagi (P)', value : 45 },
      { name : 'Siang (S)', value : 35 },
      { name : 'Malam (M)', value : 20 },
    ];

  const option = {
    backgroundColor : 'transparent',
    tooltip         : {
      trigger         : 'item',
      backgroundColor : '#14213d',
      borderColor     : '#1f3a68',
      textStyle       : { color : '#ffffff', fontSize : 12 },
    },
    legend : {
      bottom    : '0%',
      left      : 'center',
      textStyle : { color : '#1f3a68', fontSize : 11 },
    },
    series : [
      {
        name              : 'Shift Ratio',
        type              : 'pie',
        radius            : ['45%', '70%'],
        avoidLabelOverlap : false,
        itemStyle         : {
          borderRadius : 8,
          borderColor  : '#ffffff',
          borderWidth  : 2,
        },
        label : {
          show : false,
        },
        data  : chartData,
        color : ['#14213d', '#3b5b92', '#f59e0b'],
      },
    ],
  };

  return <ReactECharts option={option}
    style={{ height : '280px', width : '100%' }}
         />;
}
