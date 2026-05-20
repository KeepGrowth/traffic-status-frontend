import axios from 'axios'
// 生产环境和开发环境请求不同API。
const baseURL =
  import.meta.env.DEV
    ? 'http://localhost:8080' // 开发环境
    : 'https://859707243.xyz:21358' // 生产环境


// 1. 创建axios实例（只做基础配置，不在headers中写死Token）
const instance = axios.create({
  baseURL: baseURL,
  timeout: 0,
  withCredentials: true
})


// 导出配置完成的axios实例
export default instance
