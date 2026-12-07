<!--
 * @Autor: yangxh 1269825764@qq.com
 * @Date: 2024-01-09 14:24:16
 * @LastEditors: yangxh 1269825764@qq.com
 * @LastEditTime: 2024-03-18 16:32:47
 * @FilePath: \SPURA-BLOG\src\components\ECharts\BasicRadarChart.vue
 * @Description: Do not edit
-->
<template>
  <div :style="{width: chartWidth, height: chartHeight}">
    <div
      ref="BasicRadarChart"
      style="width:100%;height:17rem;"
    ></div>
  </div>
</template>

<script>
// 引入基本模板
let Echarts = require("echarts/lib/echarts");
// 按需引入需要的组件模块
require('echarts/lib/component/legend');
require('echarts/lib/chart/radar');
export default {
  props: {
    chartData: {
      type: Object,
      required: true
    },
    chartWidth: {
      type: String,
      default: '100%'
    },
    chartHeight: {
      type: String,
      default: '17rem'
    }
  },
  data() {
    return {
      chart: null,
    };
  },
  mounted() {
    this.createChart();
  },
  methods: {

    createChart() {
      this.chart = Echarts.init(this.$refs.BasicRadarChart);
      const option = {
        color: ['#22d3ee', '#a855f7', '#f472b6', '#38bdf8'],
        legend: {
          bottom: 0,
          orient: 'horizontal',
          itemWidth: 10,
          itemHeight: 10,
          data: this.chartData.legendData || [],
          textStyle: {
            fontSize: 11,
            color: '#8fa1b8',
          },
        },
        radar: {
          center: ['50%', '46%'],
          radius: '62%',
          splitNumber: 4,
          axisName: {
            color: '#9fb6cd',
            fontSize: 11,
          },
          axisLine: {
            lineStyle: { color: 'rgba(34, 211, 238, 0.22)' },
          },
          splitLine: {
            lineStyle: { color: 'rgba(34, 211, 238, 0.18)' },
          },
          splitArea: {
            areaStyle: {
              color: ['rgba(34, 211, 238, 0.04)', 'rgba(168, 85, 247, 0.04)'],
            },
          },
          indicator: this.chartData.indicator || [],
        },
        series: [
          {
            name: this.chartData.seriesName || '',
            type: 'radar',
            symbolSize: 4,
            lineStyle: { width: 1.6 },
            areaStyle: { opacity: 0.18 },
            data: this.chartData.seriesData || [],
          },
        ],
      };
      this.chart.setOption(option)
    }
  }
};
</script>

<style scoped>
</style>
