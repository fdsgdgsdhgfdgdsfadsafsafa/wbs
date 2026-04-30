import http from './http'

export const authApi = {
  login: (username: string, password: string) =>
    http.post<{ success: boolean; data: { token: string } }>('/auth/login', { username, password })
}
