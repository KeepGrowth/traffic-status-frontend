import { ref, computed } from 'vue'
import { defineStore } from 'pinia'
import api from '@/utils/request.js'
import { ElNotification } from 'element-plus'

const useTrafficStore = defineStore('traffic', () => {
  // 交通态势
  const traffic_info = ref({})

  // 图表数据
  const chartData = ref([])

  // 请求最新综合态势指标
  const getLatestTrafficIndicator = async () => {
    const res = await api.get('/api/traffic/latest')
    traffic_info.value = res.data.data
  }

  // 请求图标数据
  const getChartData = async () => {
    const res = await api.get('/api/traffic/list')
    chartData.value = res.data.data
    console.log(chartData.value)
    return res.data.data
  }

  // 下载报告
  const getReport = async () => {
    ElNotification.success({
      title: '正在生成报告...',
      message: "后端正在生成word交通态势分析报告，请耐心等待~"
    })

    try {
      // 发请求，必须加 responseType: 'blob'
      const res = await api.get('/report', {
        responseType: 'blob'
      })

      // 自动创建下载链接并自动触发下载
      const blob = new Blob([res.data], {
        type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
      })
      const downloadUrl = URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = downloadUrl
      link.download = '天源路交通态势分析报告.docx'

      // ✅ 这里自动执行点击，自动下载，不需要你管
      link.click()

      // 释放内存
      URL.revokeObjectURL(downloadUrl)

      ElNotification.success({
        title: '下载成功',
        message: '报告已自动开始下载，请查看浏览器下载栏'
      })
    } catch (error) {
      ElNotification.error({
        title: '下载失败',
        message: '生成报告异常，请重试'
      })
      console.error('下载报错：', error)
    }
  }

  // 暴露给外部
  return {
    getLatestTrafficIndicator,
    getChartData,
    chartData,
    getReport,
    traffic_info
  }

}, {
  persist: true
})

export default useTrafficStore
