import { createApp } from 'vue'
import { createPinia } from 'pinia'
import App from './App.vue'
import router from './router'
import { configureBaseUrl } from './api/http'

localStorage.removeItem('weigh_barcode_token')

async function bootstrap() {
  try {
    const config = await window.weighBarcodeAgent.loadConfig()
    if (config?.serverBaseUrl) {
      configureBaseUrl(config.serverBaseUrl)
    }
  } catch {
    // Config load failure is non-fatal.
  }

  const app = createApp(App)
  app.use(createPinia())
  app.use(router)
  app.mount('#app')
}

bootstrap()
