<template>
  <div class="auth-page">
    <div class="auth-layout">
      <section class="auth-aside">
        <p class="eyebrow">JOIN VDISH</p>
        <h1>创建账号，开始记录和发现食堂好菜</h1>
        <p class="aside-copy">
          注册后你可以参与评分、发表评论、体验 AI 推荐，还能和大家一起把校园食堂吃得更明白。
        </p>

        <div class="feature-list">
          <div class="feature-item">
            <span>01</span>
            <div>
              <strong>参与评分</strong>
              <p>把你的真实口味感受沉淀成榜单的一部分。</p>
            </div>
          </div>
          <div class="feature-item">
            <span>02</span>
            <div>
              <strong>发布评论</strong>
              <p>告诉大家哪些菜值得点，哪些菜更适合避雷。</p>
            </div>
          </div>
          <div class="feature-item">
            <span>03</span>
            <div>
              <strong>智能推荐</strong>
              <p>让 AI 结合食堂场景，给你更轻松的点餐建议。</p>
            </div>
          </div>
        </div>
      </section>

      <el-card class="auth-card">
        <div class="card-head">
          <p class="card-kicker">REGISTER</p>
          <h2>创建账号</h2>
          <p>填写下面的信息，几步就能完成注册。</p>
        </div>

        <el-form
          ref="registerFormRef"
          :model="registerForm"
          :rules="rules"
          label-position="top"
          class="auth-form"
        >
          <div class="form-grid">
            <el-form-item label="用户名" prop="username">
              <el-input v-model="registerForm.username" placeholder="请输入用户名" />
            </el-form-item>

            <el-form-item label="真实姓名" prop="realName">
              <el-input v-model="registerForm.realName" placeholder="请输入真实姓名" />
            </el-form-item>
          </div>

          <div class="form-grid">
            <el-form-item label="密码" prop="password">
              <el-input
                v-model="registerForm.password"
                type="password"
                placeholder="请输入密码"
                show-password
              />
            </el-form-item>

            <el-form-item label="确认密码" prop="confirmPassword">
              <el-input
                v-model="registerForm.confirmPassword"
                type="password"
                placeholder="请再次输入密码"
                show-password
              />
            </el-form-item>
          </div>

          <el-form-item label="学号" prop="studentId">
            <el-input v-model="registerForm.studentId" placeholder="请输入学号" />
          </el-form-item>

          <el-form-item>
            <el-button type="primary" class="submit-btn" :loading="loading" @click="handleRegister">
              注册
            </el-button>
          </el-form-item>

          <div class="switch-link">
            已有账号？
            <router-link to="/login">立即登录</router-link>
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
import { register } from '../api'

const router = useRouter()
const registerFormRef = ref()
const loading = ref(false)
const registerForm = reactive({
  username: '',
  password: '',
  confirmPassword: '',
  realName: '',
  studentId: ''
})

function validateConfirmPassword(rule, value, callback) {
  if (value !== registerForm.password) {
    callback(new Error('两次输入的密码不一致'))
    return
  }

  callback()
}

const rules = {
  username: [{ required: true, message: '请输入用户名', trigger: 'blur' }],
  password: [
    { required: true, message: '请输入密码', trigger: 'blur' },
    { min: 6, message: '密码长度不能小于 6 位', trigger: 'blur' }
  ],
  confirmPassword: [
    { required: true, message: '请确认密码', trigger: 'blur' },
    { validator: validateConfirmPassword, trigger: 'blur' }
  ],
  realName: [{ required: true, message: '请输入真实姓名', trigger: 'blur' }],
  studentId: [{ required: true, message: '请输入学号', trigger: 'blur' }]
}

async function handleRegister() {
  if (!registerFormRef.value) return

  const valid = await registerFormRef.value.validate().catch(() => false)
  if (!valid) return

  loading.value = true

  try {
    const payload = {
      username: registerForm.username,
      password: registerForm.password,
      realName: registerForm.realName,
      studentId: registerForm.studentId
    }

    await register(payload)
    ElMessage.success('注册成功，请登录')
    router.push('/login')
  } catch (error) {
    console.error('register failed:', error)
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
  grid-template-columns: minmax(320px, 1fr) minmax(420px, 520px);
  gap: 24px;
  align-items: stretch;
  max-width: 1220px;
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

.form-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0 16px;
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

  .form-grid {
    grid-template-columns: 1fr;
  }
}
</style>
