import axios from 'axios'
import { ElMessage } from 'element-plus'

const DEFAULT_API_BASE_URL = '/api'
const AUTH_FREE_PATHS = ['/user/login', '/user/register']

export const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || DEFAULT_API_BASE_URL).replace(/\/$/, '')

const request = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json'
  }
})

request.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token')
    const url = config.url || ''
    const needsToken = !AUTH_FREE_PATHS.some((path) => url.includes(path))

    if (token && needsToken) {
      config.headers.token = token
    }

    console.log('[request]', {
      method: config.method,
      url: `${config.baseURL}${url}`,
      data: config.data,
      params: config.params
    })

    return config
  },
  (error) => Promise.reject(error)
)

request.interceptors.response.use(
  (response) => {
    if (response.config.rawResponse) {
      return response.data
    }

    const res = response.data

    if (res.code !== 1) {
      const message = res.msg || '请求失败'
      ElMessage.error(message)
      return Promise.reject(new Error(message))
    }

    return res
  },
  (error) => {
    const responseMessage = error.response?.data?.msg
    const message =
      responseMessage ||
      (error.code === 'ECONNABORTED' ? '请求超时，请稍后重试' : '网络异常，请检查接口服务')

    ElMessage.error(message)
    return Promise.reject(error)
  }
)

export default request
