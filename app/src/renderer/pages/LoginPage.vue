<template>
  <div class="login-wrapper">
    <div class="login-card">
      <h1>称重条码系统</h1>
      <form @submit.prevent="handleLogin">
        <div class="field">
          <label>用户名</label>
          <input v-model="username" type="text" placeholder="请输入用户名" required />
        </div>
        <div class="field">
          <label>密码</label>
          <input v-model="password" type="password" placeholder="请输入密码" required />
        </div>
        <div class="field remember">
          <label>
            <input type="checkbox" v-model="rememberUsername" />
            记住用户名
          </label>
        </div>
        <p v-if="authStore.error" class="error">{{ authStore.error }}</p>
        <button type="submit" :disabled="loading">{{ loading ? '登录中...' : '登录' }}</button>
      </form>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '../stores/auth'

const router = useRouter()
const authStore = useAuthStore()
const username = ref('')
const password = ref('')
const loading = ref(false)

const savedUsername = localStorage.getItem('weigh_barcode_remembered_username')
const rememberUsername = ref(!!savedUsername)
if (savedUsername) {
  username.value = savedUsername
}

async function handleLogin() {
  loading.value = true
  const ok = await authStore.login(username.value, password.value)
  loading.value = false
  if (ok) {
    if (rememberUsername.value) {
      localStorage.setItem('weigh_barcode_remembered_username', username.value)
    } else {
      localStorage.removeItem('weigh_barcode_remembered_username')
    }
    router.push('/workbench')
  }
}
</script>

<style scoped>
.login-wrapper { display: flex; justify-content: center; align-items: center; height: 100vh; background: #f5f5f5; }
.login-card { background: white; padding: 40px; border-radius: 8px; box-shadow: 0 2px 12px rgba(0,0,0,0.1); min-width: 320px; }
h1 { text-align: center; margin-bottom: 24px; color: #333; }
.field { margin-bottom: 16px; }
.field label { display: block; margin-bottom: 4px; color: #555; }
input { width: 100%; padding: 8px 12px; border: 1px solid #ddd; border-radius: 4px; box-sizing: border-box; }
button { width: 100%; padding: 10px; background: #1976d2; color: white; border: none; border-radius: 4px; cursor: pointer; font-size: 1rem; }
button:disabled { opacity: 0.6; }
.error { color: #d32f2f; font-size: 0.9rem; }
input[type="checkbox"] { width: auto; }
</style>
