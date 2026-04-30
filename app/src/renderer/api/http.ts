import axios from 'axios'

const http = axios.create({ baseURL: '/' })

export function configureBaseUrl(serverBaseUrl: string) {
  http.defaults.baseURL = serverBaseUrl.replace(/\/$/, '') + '/api'
}

http.interceptors.request.use(config => {
  const token = localStorage.getItem('weigh_barcode_token')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

let isRedirectingToLogin = false

http.interceptors.response.use(
  res => res,
  err => {
    if (
      err.response?.status === 401 &&
      !err.config?.url?.endsWith('/auth/login') &&
      !isRedirectingToLogin
    ) {
      isRedirectingToLogin = true
      localStorage.removeItem('weigh_barcode_token')
      alert('登录已过期，请重新登录')
      window.location.hash = '#/login'
    }
    return Promise.reject(err)
  }
)

export default http
