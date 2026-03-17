<script setup>
import { ref, onMounted, onBeforeUnmount, watch, computed } from 'vue'
import * as echarts from 'echarts'

const props = defineProps({
  title: {
    type: String,
    default: '标题样式'
  },
  chartHeight: {
    type: [Number, String],
    default: 180
  },
  // 横坐标数据
  xAxis: {
    type: Array,
    default: () => ['1月', '2月', '3月', '4月', '5月', '6月', '7月', '8月', '9月', '10月', '11月', '12月']
  },
  // 系列数据
  series: {
    type: Array,
    default: () => [
      {
        name: '示例数据',
        color: '#64cd84',
        data: [8, 4, 6, 5, 4, 6, 2, 1, 7, 6, 8, 4]
      }
    ]
  }
})

const chartRef = ref(null)
let myChart = null

// 2. 提取 Series 生成逻辑，使用传入的颜色配置
const createSeriesConfig = (item) => {
  const color = item.color || '#64cd84'
  return {
    name: item.name,
    type: 'line',
    smooth: true,
    symbol: 'circle',
    symbolSize: 6,
    showSymbol: false,
    lineStyle: {
      width: 3,
      color,
      shadowColor: color,
      shadowBlur: 10
    },
    itemStyle: {
      color,
      borderColor: '#fff',
      borderWidth: 2,
      shadowColor: color,
      shadowBlur: 5
    },
    areaStyle: {
      opacity: 0.3,
      color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
        { offset: 0, color },
        { offset: 1, color: 'rgba(0,0,0,0)' }
      ])
    },
    emphasis: {
      focus: 'series',
      lineStyle: { width: 4, shadowBlur: 15 },
      itemStyle: { symbolSize: 8, shadowBlur: 10 }
    },
    data: item.data || []
  }
}

// 3. 动态生成 Option，确保每次都能获取最新的 props
const getChartOption = () => {
  // 动态生成 Legend 数据
  const legendData = props.series.map(item => item.name)

  return {
    tooltip: {
      trigger: 'axis',
      axisPointer: {
        type: 'cross',
        label: { backgroundColor: '#6a7985' },
        crossStyle: { color: 'rgba(255,255,255,0.2)', width: 1, type: 'dashed' }
      },
      backgroundColor: 'rgba(11, 17, 32, 0.8)',
      borderColor: 'rgba(255,255,255,0.1)',
      textStyle: { color: '#fff', fontSize: 13 },
      padding: [10, 15],
      extraCssText: 'box-shadow: 0 4px 12px rgba(0,0,0,0.5); border-radius: 4px;'
    },
    legend: {
      data: legendData,
      top: 10,
      left: 'center',
      icon: 'roundRect',
      itemWidth: 12,
      itemHeight: 12,
      textStyle: { color: '#aab4c4', fontSize: 13 },
      selectedMode: 'single'
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '3%',
      top: props.series.length > 1 ? '20%' : '15%', // 根据系列数量动态调整顶部间距
      containLabel: true,
      borderColor: 'rgba(255,255,255,0.05)'
    },
    xAxis: {
      type: 'category',
      boundaryGap: false,
      data: props.xAxis,
      axisLine: { show: true, lineStyle: { color: 'rgba(255,255,255,0.1)' } },
      axisTick: { show: false },
      axisLabel: { color: '#aab4c4', fontSize: 12, margin: 15 }
    },
    yAxis: {
      type: 'value',
      splitNumber: 4,
      axisLine: { show: false },
      axisTick: { show: false },
      axisLabel: { color: '#aab4c4', fontSize: 12 },
      splitLine: {
        show: true,
        lineStyle: { color: 'rgba(255,255,255,0.05)', type: 'dashed' }
      }
    },
    series: props.series.map(createSeriesConfig)
  }
}

// 初始化图表函数
const initChart = () => {
  if (!chartRef.value) return

  if (!myChart) {
    myChart = echarts.init(chartRef.value)
    window.addEventListener('resize', handleResize)
  }

  myChart.setOption(getChartOption(), { notMerge: true }) // notMerge: true 确保完全重绘配置，防止旧数据残留
}

const handleResize = () => {
  if (myChart) {
    myChart.resize()
  }
}

onMounted(() => {
  initChart()
})

// 4. 监听 props 变化，实现动态更新
watch(() => [props.xAxis, props.series, props.title], () => {
  if (myChart) {
    myChart.setOption(getChartOption(), { notMerge: true })
  }
}, { deep: true })

onBeforeUnmount(() => {
  if (myChart) {
    myChart.dispose()
    myChart = null
  }
  window.removeEventListener('resize', handleResize)
})
</script>

<template>
  <div class="box">
    <div class="tit">{{ title }}</div>
    <div
      ref="chartRef"
      class="chart-container"
      :style="{ height: typeof chartHeight === 'number' ? chartHeight + 'px' : chartHeight }"
    ></div>
  </div>
</template>

<style scoped>
.box {
  width: 100%;
  /* 可选：添加一些基础容器样式 */
  overflow: hidden;
}

.tit {
  /* 标题样式可根据实际需求补充 */
  font-size: 16px;
  font-weight: bold;
  margin-bottom: 10px;
  color: #fff; /* 假设是深色主题 */
}

.chart-container {
  width: 100%;
  /* 高度由内联样式控制 */
}
</style>
