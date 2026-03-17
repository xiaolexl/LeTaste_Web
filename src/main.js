import { createApp } from 'vue'
import { createPinia } from 'pinia'
import ElementPlus from 'element-plus'
import 'element-plus/dist/index.css'
import App from './App.vue'
import router from './router'

const savedTheme = localStorage.getItem('theme-mode')
if (savedTheme === 'dark') {
  document.documentElement.classList.add('dark-theme')
  document.body.classList.add('dark-theme')
}

const app = createApp(App)
const pinia = createPinia()

app.use(pinia)
app.use(router)
app.use(ElementPlus)

app.mount('#app')
