import { createRouter, createWebHashHistory } from 'vue-router'
import LoginPage from '../pages/LoginPage.vue'
import WorkbenchPage from '../pages/WorkbenchPage.vue'
import PackagingPage from '../pages/PackagingPage.vue'
import SettingsApp from '../settings/SettingsApp.vue'

const router = createRouter({
  history: createWebHashHistory(),
  routes: [
    { path: '/', redirect: '/workbench' },
    { path: '/login', component: LoginPage },
    { path: '/workbench', component: WorkbenchPage, meta: { requiresAuth: true } },
    { path: '/packaging', component: PackagingPage, meta: { requiresAuth: true } },
    { path: '/settings', component: SettingsApp },
  ]
})

router.beforeEach((to) => {
  if (to.meta.requiresAuth && !localStorage.getItem('weigh_barcode_token')) {
    return '/login'
  }
})

export default router
