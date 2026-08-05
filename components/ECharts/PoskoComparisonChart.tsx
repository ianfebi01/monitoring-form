'use client';

import React from 'react';
import ReactECharts from 'echarts-for-react';

interface PoskoComparisonChartProps {
  data?: {
    sps4: { post: string; count: number }[];
    material: { post: string; count: number }[];
  };
}

export default function PoskoComparisonChart( { data }: PoskoComparisonChartProps ) {
  const getPostVal = ( arr: any[] = [], postName: string ) => {
    const item = arr.find( ( i ) => i.post === postName );
    
    return item ? parseInt( item.count, 10 ) : 0;
  };

  const ciledugSps4 = getPostVal( data?.sps4, 'CILEDUG' ) || 28;
  const bintaroSps4 = getPostVal( data?.sps4, 'BINTARO' ) || 22;

  const ciledugMat = getPostVal( data?.material, 'CILEDUG' ) || 42;
  const bintaroMat = getPostVal( data?.material, 'BINTARO' ) || 35;

  const option = {
    backgroundColor : 'transparent',
    tooltip         : {
      trigger         : 'axis',
      backgroundColor : '#14213d',
      borderColor     : '#1f3a68',
      textStyle       : { color : '#ffffff', fontSize : 12 },
    },
    legend : {
      bottom    : '0%',
      textStyle : { color : '#1f3a68', fontSize : 11 },
    },
    grid : {
      top          : '10%',
      left         : '3%',
      right        : '4%',
      bottom       : '15%',
      containLabel : true,
    },
    xAxis : {
      type      : 'category',
      data      : ['CILEDUG', 'BINTARO'],
      axisLine  : { lineStyle : { color : '#3b5b92' } },
      axisLabel : { color : '#14213d', fontSize : 12, fontWeight : 'bold' },
    },
    yAxis : {
      type      : 'value',
      axisLine  : { show : false },
      splitLine : { lineStyle : { color : '#f4f6fb' } },
      axisLabel : { color : '#1f3a68', fontSize : 11 },
    },
    series : [
      {
        name      : 'SPS4 Submissions',
        type      : 'bar',
        barWidth  : '25%',
        itemStyle : { color : '#14213d', borderRadius : [6, 6, 0, 0] },
        data      : [ciledugSps4, bintaroSps4],
      },
      {
        name      : 'Material Usage Logs',
        type      : 'bar',
        barWidth  : '25%',
        itemStyle : { color : '#3b5b92', borderRadius : [6, 6, 0, 0] },
        data      : [ciledugMat, bintaroMat],
      },
    ],
  };

  return <ReactECharts option={option}
    style={{ height : '280px', width : '100%' }}
         />;
}
