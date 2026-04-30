import { defineStore } from 'pinia'
import { ref } from 'vue'
import { authApi } from '../api/auth'

export const useAuthStore = defineStore('auth', () => {
  const token = ref<string | null>(localStorage.getItem('weigh_barcode_token'))
  const username = ref<string | null>(null)
  const error = ref<string | null>(null)

  async function login(u: string, p: string): Promise<boolean> {
    try {
      const res = await authApi.login(u, p)
      token.value = res.data.data.token
      username.value = u
      localStorage.setItem('weigh_barcode_token', token.value)
      error.value = null
      return true
    } catch (e: any) {
      error.value = e.response?.data?.message ?? 'Login failed'
      return false
    }
  }

  function logout() {
    token.value = null; username.value = null
    localStorage.removeItem('weigh_barcode_token')
  }

  const isLoggedIn = () => !!token.value

  return { token, username, error, login, logout, isLoggedIn }
})
