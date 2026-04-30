// @vitest-environment jsdom
import { describe, it, expect, beforeEach, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import { setActivePinia, createPinia } from 'pinia'
import { createRouter, createWebHashHistory } from 'vue-router'
import LoginPage from '../../../src/renderer/pages/LoginPage.vue'

// Mock auth store
const mockLogin = vi.fn().mockResolvedValue(true)
vi.mock('../../../src/renderer/stores/auth', () => ({
  useAuthStore: () => ({
    login: mockLogin,
    error: null,
  }),
}))

function createTestRouter() {
  return createRouter({
    history: createWebHashHistory(),
    routes: [
      { path: '/', component: { template: '<div/>' } },
      { path: '/login', component: LoginPage },
      { path: '/workbench', component: { template: '<div/>' } },
    ],
  })
}

describe('LoginPage - 璁颁綇鐢ㄦ埛鍚?, () => {
  beforeEach(() => {
    setActivePinia(createPinia())
    localStorage.clear()
    vi.clearAllMocks()
    mockLogin.mockResolvedValue(true) // reset to success by default
  })

  it('榛樿涓嶅嬀閫夊閫夋', () => {
    const wrapper = mount(LoginPage, {
      global: { plugins: [createTestRouter()] },
    })
    const checkbox = wrapper.find('input[type="checkbox"]')
    expect(checkbox.exists()).toBe(true)
    expect((checkbox.element as HTMLInputElement).checked).toBe(false)
  })

  it('鑻?localStorage 鏈変繚瀛樼殑鐢ㄦ埛鍚嶏紝鍒欓濉苟鍕鹃€?, () => {
    localStorage.setItem('weigh_barcode_remembered_username', 'testuser')
    const wrapper = mount(LoginPage, {
      global: { plugins: [createTestRouter()] },
    })
    const usernameInput = wrapper.find('input[type="text"]')
    const checkbox = wrapper.find('input[type="checkbox"]')
    expect((usernameInput.element as HTMLInputElement).value).toBe('testuser')
    expect((checkbox.element as HTMLInputElement).checked).toBe(true)
  })

  it('鍕鹃€夊悗鐧诲綍鎴愬姛锛屼繚瀛樼敤鎴峰悕鍒?localStorage', async () => {
    const wrapper = mount(LoginPage, {
      global: { plugins: [createTestRouter()] },
    })
    await wrapper.find('input[type="text"]').setValue('operator')
    await wrapper.find('input[type="checkbox"]').setValue(true)
    await wrapper.find('form').trigger('submit')
    await vi.waitFor(() => {
      expect(localStorage.getItem('weigh_barcode_remembered_username')).toBe('operator')
    })
  })

  it('鏈嬀閫夌櫥褰曟垚鍔燂紝娓呴櫎 localStorage 涓殑鐢ㄦ埛鍚?, async () => {
    localStorage.setItem('weigh_barcode_remembered_username', 'olduser')
    const wrapper = mount(LoginPage, {
      global: { plugins: [createTestRouter()] },
    })
    // 缁勪欢鍒濆鍖栨椂鍥?localStorage 鏈夊€艰€岃嚜鍔ㄥ嬀閫夛紝姝ゅ鎵嬪姩鍙栨秷
    await wrapper.find('input[type="checkbox"]').setValue(false)
    await wrapper.find('input[type="text"]').setValue('operator')
    await wrapper.find('form').trigger('submit')
    await vi.waitFor(() => {
      expect(localStorage.getItem('weigh_barcode_remembered_username')).toBeNull()
    })
  })

  it('鐧诲綍澶辫触鏃朵笉淇敼 localStorage', async () => {
    localStorage.setItem('weigh_barcode_remembered_username', 'existing')
    mockLogin.mockResolvedValue(false)
    const wrapper = mount(LoginPage, {
      global: { plugins: [createTestRouter()] },
    })
    await wrapper.find('input[type="checkbox"]').setValue(false)
    await wrapper.find('input[type="text"]').setValue('operator')
    await wrapper.find('form').trigger('submit')
    await vi.waitFor(() => {
      // localStorage should be unchanged after failed login
      expect(localStorage.getItem('weigh_barcode_remembered_username')).toBe('existing')
    })
  })
})

