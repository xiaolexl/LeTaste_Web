<template>
  <div class="api-test-container">
    <el-card class="test-card">
      <div class="page-head">
        <div>
          <p class="eyebrow">AI DEBUG</p>
          <h2 class="title">AI 接口测试</h2>
          <p class="subtitle">这里可以直接测试新的 `Flux&lt;String&gt;` AI 接口，并观察用户专属会话。</p>
        </div>
        <el-button @click="router.push('/dishes')">返回主页</el-button>
      </div>

      <el-descriptions :column="1" border class="meta-box">
        <el-descriptions-item label="API 基础地址">
          <code>{{ apiBaseUrl }}</code>
        </el-descriptions-item>
        <el-descriptions-item label="AI 接口地址">
          <code>{{ `${apiBaseUrl}/ai/chat?prompt=...&chatId=${chatId}` }}</code>
        </el-descriptions-item>
        <el-descriptions-item label="当前会话 ID">
          <code>{{ chatId }}</code>
        </el-descriptions-item>
        <el-descriptions-item label="Token 状态">
          <el-tag :type="token ? 'success' : 'danger'">
            {{ token ? '已登录' : '未登录' }}
          </el-tag>
        </el-descriptions-item>
      </el-descriptions>

      <el-form label-position="top" class="prompt-form">
        <el-form-item label="测试问题">
          <el-input
            v-model="prompt"
            type="textarea"
            :rows="5"
            placeholder="比如：请推荐三道适合学生食堂的高性价比菜品"
          />
        </el-form-item>
      </el-form>

      <div class="actions">
        <el-button type="primary" :loading="aiLoading" @click="testAiChat">测试 AI 对话</el-button>
        <el-button plain @click="resetChatId">重置会话</el-button>
        <el-button :loading="dishLoading" @click="testDishList">测试菜品列表</el-button>
        <el-button type="warning" @click="clearToken">清除 Token</el-button>
        <el-button @click="openApiUrl">打开接口首页</el-button>
      </div>

      <div v-if="aiAnswer" class="answer-box">
        <div class="result-title">AI 返回内容</div>
        <div class="answer-content">{{ aiAnswer }}</div>
      </div>

      <div v-if="result" class="result-box">
        <div class="result-title">最近一次响应</div>
        <pre>{{ JSON.stringify(result, null, 2) }}</pre>
      </div>
    </el-card>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { clearAiChatId, getAiChatId, getDishList, streamAiChat } from '../api'
import { API_BASE_URL } from '../utils/request'

const router = useRouter()
const apiBaseUrl = API_BASE_URL
const token = ref(localStorage.getItem('token'))
const userId = localStorage.getItem('userId')
const chatId = ref(getAiChatId(userId))
const aiLoading = ref(false)
const dishLoading = ref(false)
const result = ref(null)
const aiAnswer = ref('')
const prompt = ref('请根据食堂场景，推荐三道受欢迎的菜品，并说明理由。')

function openApiUrl() {
  window.open(apiBaseUrl, '_blank')
}

function clearToken() {
  clearAiChatId(userId)
  localStorage.removeItem('token')
  localStorage.removeItem('userId')
  localStorage.removeItem('userName')
  token.value = ''
  result.value = null
  aiAnswer.value = ''
  ElMessage.success('Token 已清除')
}

function resetChatId() {
  clearAiChatId(userId)
  chatId.value = getAiChatId(userId)
  aiAnswer.value = ''
  result.value = null
  ElMessage.success('已重置当前会话')
}

async function testDishList() {
  dishLoading.value = true

  try {
    const res = await getDishList()
    result.value = res
    ElMessage.success('菜品列表接口调用成功')
  } catch (error) {
    result.value = error.response?.data || { message: error.message }
    console.error('test dish list failed:', error)
  } finally {
    dishLoading.value = false
  }
}

async function testAiChat() {
  if (!prompt.value.trim()) {
    ElMessage.warning('请输入测试问题')
    return
  }

  aiLoading.value = true
  aiAnswer.value = ''

  try {
    result.value = {
      mode: 'flux',
      prompt: prompt.value.trim(),
      chatId: chatId.value,
      chunks: []
    }

    await streamAiChat(prompt.value.trim(), chatId.value, {
      onChunk(chunk) {
        aiAnswer.value += chunk
        result.value.chunks.push(chunk)
      }
    })

    result.value = {
      mode: 'flux',
      prompt: prompt.value.trim(),
      chatId: chatId.value,
      answer: aiAnswer.value
    }
    ElMessage.success('AI 接口调用成功')
  } catch (error) {
    result.value = { message: error.message }
    console.error('test ai chat failed:', error)
  } finally {
    aiLoading.value = false
  }
}
</script>

<style scoped>
.api-test-container {
  min-height: 100vh;
  padding: 24px;
  background: var(--app-bg);
  color: var(--text-primary);
}

.test-card {
  max-width: 980px;
  margin: 0 auto;
  background: var(--surface-bg);
  border: 1px solid var(--border-soft);
  box-shadow: var(--shadow-soft);
}

.page-head {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 16px;
  margin-bottom: 24px;
}

.eyebrow {
  margin-bottom: 8px;
  color: var(--accent);
  font-size: 12px;
  font-weight: 700;
  letter-spacing: 0.16em;
}

.title {
  margin: 0;
  font-size: 30px;
}

.subtitle {
  margin-top: 8px;
  color: var(--text-secondary);
}

.meta-box {
  margin-bottom: 24px;
}

.prompt-form {
  margin-bottom: 16px;
}

.actions {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  margin-bottom: 24px;
}

.answer-box,
.result-box {
  margin-top: 20px;
  padding: 18px;
  border: 1px solid var(--border-soft);
  border-radius: 18px;
  background: var(--surface-muted);
  overflow: auto;
}

.result-title {
  margin-bottom: 12px;
  color: var(--text-primary);
  font-size: 16px;
  font-weight: 700;
}

.answer-content {
  color: var(--text-primary);
  line-height: 1.8;
  white-space: pre-wrap;
}

.result-box pre {
  margin: 0;
  color: var(--text-primary);
  white-space: pre-wrap;
  word-break: break-word;
}

@media (max-width: 720px) {
  .api-test-container {
    padding: 16px;
  }

  .page-head {
    flex-direction: column;
    align-items: stretch;
  }
}
</style>
