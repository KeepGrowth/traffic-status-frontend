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
        color: '#64cd84', // 主色调
        data: [8, 4, 6, 5, 4, 6, 2, 1, 7, 6, 8, 4]
      }
    ]
  }
})

const chartRef = ref(null)
let myChart = null

// 2. 提取 Series 生成逻辑 (修改为柱状图配置)
const createSeriesConfig = (item) => {
  const color = item.color || '#64cd84'

  return {
    name: item.name,
    type: 'bar', // 改为柱状图
    barWidth: '40%', // 柱子宽度，可根据需求调整，也可设为固定像素如 '20px'
    cursor: 'pointer',

    // 柱子样式
    itemStyle: {
      // 使用线性渐变，保持与原折线图填充区域相似的风格
      color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
        { offset: 0, color: color },       // 顶部颜色
        { offset: 1, color: 'rgba(0,0,0,0)' } // 底部透明，制造发光/渐变感
      ]),
      borderRadius: [4, 4, 0, 0], // 顶部圆角
      shadowColor: color,
      shadowBlur: 10,
      opacity: 0.9
    },

    // 高亮状态
    emphasis: {
      focus: 'series',
      itemStyle: {
        opacity: 1,
        shadowBlur: 15,
        shadowColor: 'rgba(0,0,0,0.3)'
      }
    },

    // 如果需要在柱子上显示数值，可以开启 label
    label: {
      show: false, // 默认关闭，如需显示改为 true
      position: 'top',
      color: '#aab4c4',
      fontSize: 10,
      formatter: '{c}'
    },

    data: item.data || []
  }
}

// 3. 动态生成 Option
const getChartOption = () => {
  const legendData = props.series.map(item => item.name)

  return {
    tooltip: {
      trigger: 'axis',
      axisPointer: {
        type: 'shadow', // 柱状图通常用阴影指示器
        label: { backgroundColor: '#6a7985' },
        shadowStyle: { color: 'rgba(255,255,255,0.1)' }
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
      top: props.series.length > 1 ? '20%' : '15%',
      containLabel: true,
      borderColor: 'rgba(255,255,255,0.05)'
    },
    xAxis: {
      type: 'category',
      boundaryGap: true, // 柱状图通常留有空隙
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

  myChart.setOption(getChartOption(), { notMerge: true })
}

const handleResize = () => {
  if (myChart) {
    myChart.resize()
  }
}

onMounted(() => {
  initChart()
})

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
  overflow: hidden;
}

.tit {
  font-size: 16px;
  font-weight: bold;
  margin-bottom: 10px;
  color: #fff;
}

.chart-container {
  width: 100%;
}
</style>
