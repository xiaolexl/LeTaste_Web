<template>
  <div class="auth-page">
    <div class="auth-layout">
      <section class="auth-aside">
        <p class="eyebrow">WELCOME BACK</p>
        <h1>登录 Vdish，查看今天最值得吃的菜</h1>
        <p class="aside-copy">
          这里可以查看食堂排行榜、菜品详情、用户评论，还能直接通过 AI 助手获取点餐建议。
        </p>

        <div class="feature-list">
          <div class="feature-item">
            <span>01</span>
            <div>
              <strong>评分榜单</strong>
              <p>快速看到哪些菜更受欢迎，少走试错路线。</p>
            </div>
          </div>
          <div class="feature-item">
            <span>02</span>
            <div>
              <strong>真实评论</strong>
              <p>参考大家对口味、分量和性价比的真实反馈。</p>
            </div>
          </div>
          <div class="feature-item">
            <span>03</span>
            <div>
              <strong>AI 助手</strong>
              <p>不知道吃什么时，可以直接让助手帮你推荐。</p>
            </div>
          </div>
        </div>
      </section>

      <el-card class="auth-card">
        <div class="card-head">
          <p class="card-kicker">LOGIN</p>
          <h2>欢迎登录</h2>
          <p>输入账号和密码，继续你的点餐探索。</p>
        </div>

        <el-form ref="loginFormRef" :model="loginForm" :rules="rules" label-position="top" class="auth-form">
          <el-form-item label="用户名" prop="username">
            <el-input v-model="loginForm.username" placeholder="请输入用户名" />
          </el-form-item>

          <el-form-item label="密码" prop="password">
            <el-input
              v-model="loginForm.password"
              type="password"
              placeholder="请输入密码"
              show-password
            />
          </el-form-item>

          <el-form-item>
            <el-button type="primary" class="submit-btn" :loading="loading" @click="handleLogin">
              登录
            </el-button>
          </el-form-item>

          <div class="switch-link">
            还没有账号？
            <router-link to="/register">立即注册</router-link>
          </div>
        </el-form>
      </el-card>
    </div>
  </div>
</template>

<script setup>
import { reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { login } from '../api'

const router = useRouter()
const loginFormRef = ref()
const loading = ref(false)
const loginForm = reactive({
  username: '',
  password: ''
})

const rules = {
  username: [{ required: true, message: '请输入用户名', trigger: 'blur' }],
  password: [
    { required: true, message: '请输入密码', trigger: 'blur' },
    { min: 6, message: '密码长度不能小于 6 位', trigger: 'blur' }
  ]
}

async function handleLogin() {
  if (!loginFormRef.value) return

  const valid = await loginFormRef.value.validate().catch(() => false)
  if (!valid) return

  loading.value = true

  try {
    const res = await login(loginForm)
    const user = res.data

    localStorage.setItem('token', user.token)
    localStorage.setItem('userId', String(user.id))
    localStorage.setItem('userName', user.userName)

    ElMessage.success('登录成功')
    router.push('/dishes')
  } catch (error) {
    console.error('login failed:', error)
  } finally {
    loading.value = false
  }
}
</script>

<style scoped>
.auth-page {
  min-height: 100vh;
  padding: 32px;
  background: var(--app-bg);
  color: var(--text-primary);
}

.auth-layout {
  display: grid;
  grid-template-columns: minmax(320px, 1fr) minmax(380px, 460px);
  gap: 24px;
  align-items: stretch;
  max-width: 1180px;
  min-height: calc(100vh - 64px);
  margin: 0 auto;
}

.auth-aside {
  display: flex;
  flex-direction: column;
  justify-content: center;
  padding: 36px;
  border: 1px solid var(--border-soft);
  border-radius: 32px;
  background: linear-gradient(135deg, var(--surface-bg), var(--surface-muted));
  box-shadow: var(--shadow-soft);
}

.eyebrow {
  margin-bottom: 12px;
  color: var(--accent);
  font-size: 12px;
  font-weight: 700;
  letter-spacing: 0.16em;
}

.auth-aside h1 {
  margin: 0;
  font-size: 40px;
  line-height: 1.15;
}

.aside-copy {
  margin-top: 18px;
  color: var(--text-secondary);
  line-height: 1.9;
}

.feature-list {
  display: flex;
  flex-direction: column;
  gap: 16px;
  margin-top: 30px;
}

.feature-item {
  display: flex;
  gap: 14px;
  padding: 16px;
  border-radius: 22px;
  background: var(--surface-strong);
  box-shadow: inset 0 0 0 1px var(--border-soft);
}

.feature-item span {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 42px;
  height: 42px;
  border-radius: 14px;
  background: linear-gradient(135deg, #f97316, #fb923c);
  color: #fff;
  font-size: 13px;
  font-weight: 800;
}

.feature-item strong {
  display: block;
  margin-bottom: 6px;
}

.feature-item p {
  color: var(--text-secondary);
  line-height: 1.7;
}

.auth-card {
  display: flex;
  flex-direction: column;
  justify-content: center;
  border: 1px solid var(--border-soft);
  border-radius: 32px;
  background: var(--surface-bg);
  box-shadow: var(--shadow-soft);
}

.card-head {
  margin-bottom: 18px;
}

.card-kicker {
  margin-bottom: 8px;
  color: var(--accent);
  font-size: 12px;
  font-weight: 700;
  letter-spacing: 0.14em;
}

.card-head h2 {
  margin: 0;
  font-size: 30px;
}

.card-head p {
  margin-top: 10px;
  color: var(--text-secondary);
}

.auth-form {
  padding-top: 8px;
}

.submit-btn {
  width: 100%;
}

.switch-link {
  margin-top: 12px;
  text-align: center;
  color: var(--text-secondary);
}

.switch-link a {
  margin-left: 6px;
  color: var(--accent);
  text-decoration: none;
}

.switch-link a:hover {
  text-decoration: underline;
}

@media (max-width: 900px) {
  .auth-page {
    padding: 16px;
  }

  .auth-layout {
    grid-template-columns: 1fr;
    min-height: auto;
  }

  .auth-aside,
  .auth-card {
    padding: 24px;
  }

  .auth-aside h1 {
    font-size: 32px;
  }
}
</style>
