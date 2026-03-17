<template>
  <div class="dishes-container">
    <header class="page-header">
      <div>
        <p class="eyebrow">VDISH RANKING</p>
        <h1 class="page-title">食堂菜品排行榜</h1>
        <p class="page-subtitle">主页按评分展示菜品，让名称和分数一眼就能看到。</p>
      </div>

      <div class="user-panel">
        <div class="user-copy">
          <span class="welcome-label">当前用户</span>
          <strong>{{ userName }}</strong>
        </div>
        <el-button type="danger" plain @click="handleLogout">退出登录</el-button>
      </div>
    </header>

    <main class="main">
      <section class="hero-panel">
        <div class="hero-copy">
          <span class="hero-badge">排行榜</span>
          <h2>按评分快速找到最值得点的菜</h2>
          <p>默认按评分降序展示，也可以切换到升序查看。</p>
        </div>

        <div class="hero-stats">
          <div class="stat-card">
            <span class="stat-label">菜品总数</span>
            <strong class="stat-value">{{ dishList.length }}</strong>
          </div>
          <div class="stat-card">
            <span class="stat-label">当前排序</span>
            <strong class="stat-value">{{ sortOrder === 'desc' ? '评分降序' : '评分升序' }}</strong>
          </div>
          <div class="stat-card">
            <span class="stat-label">在售菜品</span>
            <strong class="stat-value">{{ activeDishCount }}</strong>
          </div>
        </div>
      </section>

      <section class="content-card">
        <div class="toolbar">
          <div class="toolbar-left">
            <div>
              <h3 class="section-title">主页榜单</h3>
              <p class="section-hint">菜品名称和评分已做重点突出展示。</p>
            </div>
            <el-button type="primary" @click="router.push('/add-dish')">添加菜品</el-button>
          </div>

          <div class="toolbar-right">
            <span class="rank-label">排序方式</span>
            <el-radio-group v-model="sortOrder" @change="handleSortChange">
              <el-radio-button label="desc">降序</el-radio-button>
              <el-radio-button label="asc">升序</el-radio-button>
            </el-radio-group>
          </div>
        </div>

        <el-table v-loading="loading" :data="dishList" class="ranking-table" style="width: 100%">
          <el-table-column label="排名" width="84" align="center">
            <template #default="{ $index }">
              <div :class="['rank-badge', getRankClass($index)]">
                {{ $index + 1 }}
              </div>
            </template>
          </el-table-column>

          <el-table-column label="菜品名称" min-width="240">
            <template #default="{ row }">
              <div class="dish-name-cell">
                <div class="dish-name">{{ row.name }}</div>
                <div class="dish-meta">
                  <span>{{ row.canteenName || '未填写食堂' }}</span>
                  <span>{{ row.canteenLocation || '未填写位置' }}</span>
                </div>
              </div>
            </template>
          </el-table-column>

          <el-table-column label="图片" width="124">
            <template #default="{ row }">
              <el-image
                :src="row.image"
                fit="cover"
                class="dish-image"
                :preview-src-list="[row.image]"
                preview-teleported
              />
            </template>
          </el-table-column>

          <el-table-column prop="description" label="描述" min-width="200" show-overflow-tooltip />

          <el-table-column label="评分" width="168" align="center">
            <template #default="{ row }">
              <div class="score-cell">
                <div class="score-value">{{ formatScore(row.score) }}</div>
                <div class="score-bar">
                  <span class="score-bar-fill" :style="{ width: `${getScorePercent(row.score)}%` }" />
                </div>
              </div>
            </template>
          </el-table-column>

          <el-table-column label="价格" width="108" align="center">
            <template #default="{ row }">
              <span class="price-text">¥{{ formatPrice(row.price) }}</span>
            </template>
          </el-table-column>

          <el-table-column label="状态" width="100" align="center">
            <template #default="{ row }">
              <el-tag :type="row.status === 1 ? 'success' : 'info'" effect="light" round>
                {{ row.status === 1 ? '在售' : '停售' }}
              </el-tag>
            </template>
          </el-table-column>

          <el-table-column label="操作" fixed="right" width="188" align="center">
            <template #default="{ row }">
              <div class="action-group">
                <el-button size="small" @click="viewDetail(row)">查看详情</el-button>
                <el-button size="small" type="danger" plain @click="handleDelete(row.id)">
                  删除
                </el-button>
              </div>
            </template>
          </el-table-column>
        </el-table>
      </section>
    </main>

    <transition name="chat-panel">
      <section v-if="chatOpen" class="ai-panel">
        <div class="ai-panel-header">
          <div>
            <p class="ai-kicker">AI ASSISTANT</p>
            <h3>菜品智能助手</h3>
          </div>
          <el-button text @click="chatOpen = false">收起</el-button>
        </div>

        <div ref="messageListRef" class="ai-messages">
          <div
            v-for="message in chatMessages"
            :key="message.id"
            :class="['ai-message', message.role === 'user' ? 'is-user' : 'is-assistant']"
          >
            <span class="ai-message-role">{{ message.role === 'user' ? '我' : 'AI' }}</span>
            <div
              class="ai-message-content"
              v-html="renderMessageContent(message)"
            />
          </div>
        </div>

        <div class="ai-quick-actions">
          <el-button size="small" plain @click="fillPrompt('推荐三道食堂里评分高、性价比也高的菜品')">
            推荐热门菜
          </el-button>
          <el-button size="small" plain @click="fillPrompt('适合减脂期的食堂菜有哪些')">
            减脂推荐
          </el-button>
        </div>

        <div class="ai-input-area">
          <el-input
            v-model="aiPrompt"
            type="textarea"
            :rows="3"
            resize="none"
            placeholder="问问 AI：今天吃什么、哪道菜评分高、哪种更划算..."
            @keydown.ctrl.enter="sendAiMessage"
          />
          <div class="ai-input-footer">
            <span>{{ aiLoading ? `AI 正在生成回答... 会话ID：${chatId}` : `Ctrl + Enter 发送` }}</span>
            <div class="ai-footer-actions">
              <el-button v-if="aiLoading" @click="stopStreaming">停止</el-button>
              <el-button type="primary" :loading="aiLoading" @click="sendAiMessage">发送</el-button>
            </div>
          </div>
        </div>
      </section>
    </transition>

    <button v-if="!chatOpen" class="ai-fab" type="button" @click="chatOpen = true">
      AI 助手
    </button>
  </div>
</template>

<script setup>
import { computed, nextTick, onBeforeUnmount, onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import {
  clearAiChatId,
  deleteDish,
  getAiChatId,
  getDishList,
  getDishListAsc,
  streamAiChat
} from '../api'

const router = useRouter()
const dishList = ref([])
const loading = ref(false)
const sortOrder = ref('desc')
const userName = localStorage.getItem('userName') || '用户'

const chatOpen = ref(false)
const aiLoading = ref(false)
const aiPrompt = ref('')
const messageListRef = ref(null)
const streamController = ref(null)
const chatId = ref(getAiChatId(localStorage.getItem('userId')))
const chatMessages = ref([
  {
    id: 1,
    role: 'assistant',
    content: '你好，我是菜品智能助手。你可以问我推荐菜品、评分趋势，或者让我们一起挑今天吃什么。'
  }
])

const activeDishCount = computed(() =>
  dishList.value.filter((item) => Number(item.status) === 1).length
)

function scrollMessagesToBottom() {
  nextTick(() => {
    const el = messageListRef.value
    if (el) {
      el.scrollTop = el.scrollHeight
    }
  })
}

async function loadDishes() {
  loading.value = true

  try {
    const requestFn = sortOrder.value === 'asc' ? getDishListAsc : getDishList
    const res = await requestFn()
    dishList.value = Array.isArray(res.data) ? res.data : []
  } catch (error) {
    console.error('load dishes failed:', error)
  } finally {
    loading.value = false
  }
}

function handleSortChange() {
  loadDishes()
}

function formatPrice(price) {
  return Number(price || 0).toFixed(2)
}

function formatScore(score) {
  return Number(score || 0).toFixed(2)
}

function getScorePercent(score) {
  const normalizedScore = Number(score || 0)
  return Math.min(100, Math.max(0, normalizedScore * 20))
}

function getRankClass(index) {
  if (index === 0) return 'rank-top-1'
  if (index === 1) return 'rank-top-2'
  if (index === 2) return 'rank-top-3'
  return 'rank-default'
}

function escapeHtml(text) {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}

function formatAssistantContent(text) {
  const normalized = escapeHtml(text || '')
    .replace(/\r\n/g, '\n')
    .replace(/---+/g, '\n<hr />\n')
    .replace(/###\s*(.+)/g, '<h4>$1</h4>')
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')

  return normalized
    .split(/\n{2,}/)
    .map((block) => block.trim())
    .filter(Boolean)
    .map((block) => {
      if (block.includes('<hr />')) {
        return block
      }

      const lines = block.split('\n').map((line) => line.trim()).filter(Boolean)
      const allNumbered = lines.length > 1 && lines.every((line) => /^\d+\./.test(line))
      const allBullets = lines.length > 1 && lines.every((line) => /^-\s*/.test(line))

      if (allNumbered) {
        const items = lines
          .map((line) => line.replace(/^\d+\.\s*/, ''))
          .map((line) => `<li>${line}</li>`)
          .join('')
        return `<ol>${items}</ol>`
      }

      if (allBullets) {
        const items = lines
          .map((line) => line.replace(/^-\s*/, ''))
          .map((line) => `<li>${line}</li>`)
          .join('')
        return `<ul>${items}</ul>`
      }

      return `<p>${block.replace(/\n/g, '<br />')}</p>`
    })
    .join('')
}

function renderMessageContent(message) {
  const content = message.content || (message.pending ? '正在思考中...' : '')
  if (message.role === 'user') {
    return `<p>${escapeHtml(content)}</p>`
  }

  return formatAssistantContent(content)
}

function fillPrompt(text) {
  aiPrompt.value = text
}

function stopStreaming() {
  streamController.value?.abort()
  streamController.value = null
  aiLoading.value = false
}

async function sendAiMessage() {
  const prompt = aiPrompt.value.trim()
  if (!prompt || aiLoading.value) return

  chatMessages.value.push({
    id: Date.now(),
    role: 'user',
    content: prompt
  })

  const assistantMessage = {
    id: Date.now() + 1,
    role: 'assistant',
    content: '',
    pending: true
  }

  chatMessages.value.push(assistantMessage)
  aiPrompt.value = ''
  aiLoading.value = true
  chatOpen.value = true
  scrollMessagesToBottom()

  const controller = new AbortController()
  streamController.value = controller

  try {
    await streamAiChat(prompt, chatId.value, {
      signal: controller.signal,
      onChunk(chunk) {
        assistantMessage.pending = false
        assistantMessage.content += chunk
        scrollMessagesToBottom()
      }
    })

    if (!assistantMessage.content.trim()) {
      assistantMessage.content = '本次请求已完成，但没有收到可显示的内容。'
    }
  } catch (error) {
    if (error.name === 'AbortError') {
      if (!assistantMessage.content.trim()) {
        assistantMessage.content = '已停止本次生成。'
      }
    } else {
      console.error('ai chat failed:', error)
      assistantMessage.content =
        assistantMessage.content || '抱歉，刚刚没有成功返回结果，你可以稍后再试一次。'
      ElMessage.error(error.message || 'AI 请求失败')
    }
  } finally {
    assistantMessage.pending = false
    aiLoading.value = false
    streamController.value = null
    scrollMessagesToBottom()
  }
}

async function handleDelete(id) {
  try {
    await ElMessageBox.confirm('确定要删除这道菜品吗？', '提示', {
      type: 'warning'
    })

    await deleteDish(id)
    ElMessage.success('删除成功')
    await loadDishes()
  } catch (error) {
    if (error !== 'cancel') {
      console.error('delete dish failed:', error)
    }
  }
}

function viewDetail(dish) {
  sessionStorage.setItem('currentDish', JSON.stringify(dish))
  router.push(`/dish/${dish.id}`)
}

function handleLogout() {
  stopStreaming()
  clearAiChatId(localStorage.getItem('userId'))
  localStorage.removeItem('token')
  localStorage.removeItem('userId')
  localStorage.removeItem('userName')
  sessionStorage.removeItem('currentDish')
  ElMessage.success('已退出登录')
  router.push('/login')
}

onMounted(loadDishes)
onBeforeUnmount(stopStreaming)
</script>

<style scoped>
.dishes-container {
  min-height: 100vh;
  background: var(--app-bg);
  color: var(--text-primary);
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 24px;
  padding: 32px 40px 20px;
}

.eyebrow {
  margin-bottom: 10px;
  color: var(--accent);
  font-size: 12px;
  font-weight: 700;
  letter-spacing: 0.18em;
}

.page-title {
  margin: 0;
  font-size: 34px;
  line-height: 1.1;
}

.page-subtitle {
  margin: 12px 0 0;
  color: var(--text-secondary);
  font-size: 15px;
}

.user-panel {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 14px 18px;
  border: 1px solid var(--border-soft);
  border-radius: 20px;
  background: var(--header-bg);
  box-shadow: var(--header-shadow);
  backdrop-filter: blur(8px);
}

.user-copy {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.welcome-label {
  color: var(--text-muted);
  font-size: 12px;
}

.main {
  padding: 0 40px 120px;
}

.hero-panel {
  display: grid;
  grid-template-columns: minmax(0, 1.6fr) minmax(320px, 1fr);
  gap: 20px;
  margin-bottom: 24px;
  padding: 28px;
  border: 1px solid var(--border-soft);
  border-radius: 28px;
  background: linear-gradient(135deg, var(--surface-bg), var(--surface-muted));
  box-shadow: var(--shadow-soft);
}

.hero-badge {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 14px;
  padding: 6px 12px;
  border-radius: 999px;
  background: var(--accent-soft);
  color: var(--accent);
  font-size: 12px;
  font-weight: 700;
}

.hero-copy h2 {
  margin: 0;
  font-size: 28px;
  line-height: 1.2;
}

.hero-copy p {
  margin: 12px 0 0;
  color: var(--text-secondary);
  font-size: 15px;
}

.hero-stats {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 14px;
}

.stat-card {
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  min-height: 118px;
  padding: 18px;
  border-radius: 22px;
  background: linear-gradient(180deg, var(--surface-strong), var(--surface-muted));
  box-shadow: inset 0 0 0 1px var(--border-soft);
}

.stat-label {
  color: var(--text-muted);
  font-size: 13px;
}

.stat-value {
  color: var(--text-primary);
  font-size: 26px;
  line-height: 1.1;
}

.content-card {
  padding: 24px;
  border-radius: 28px;
  background: var(--surface-bg);
  box-shadow: var(--shadow-soft);
}

.toolbar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 16px;
  margin-bottom: 22px;
}

.toolbar-left {
  display: flex;
  align-items: center;
  gap: 18px;
}

.section-title {
  margin: 0;
  font-size: 24px;
}

.section-hint {
  margin: 6px 0 0;
  color: var(--text-secondary);
  font-size: 14px;
}

.toolbar-right {
  display: flex;
  align-items: center;
  gap: 12px;
}

.rank-label {
  color: var(--text-secondary);
  font-size: 14px;
  font-weight: 600;
}

.ranking-table {
  border-radius: 20px;
  overflow: hidden;
}

:deep(.ranking-table th.el-table__cell) {
  background: var(--surface-muted);
  color: var(--text-primary);
  font-weight: 700;
}

:deep(.ranking-table td.el-table__cell) {
  padding-top: 18px;
  padding-bottom: 18px;
}

:deep(.ranking-table .el-table__row:hover > td.el-table__cell) {
  background: var(--surface-muted);
}

.rank-badge {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 42px;
  height: 42px;
  border-radius: 14px;
  font-size: 16px;
  font-weight: 800;
}

.rank-top-1 {
  background: linear-gradient(135deg, #f59e0b, #f97316);
  color: #fff;
}

.rank-top-2 {
  background: linear-gradient(135deg, #94a3b8, #64748b);
  color: #fff;
}

.rank-top-3 {
  background: linear-gradient(135deg, #fdba74, #ea580c);
  color: #fff;
}

.rank-default {
  background: var(--surface-muted);
  color: var(--text-secondary);
}

.dish-name-cell {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.dish-name {
  color: var(--text-primary);
  font-size: 20px;
  font-weight: 800;
  line-height: 1.2;
}

.dish-meta {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  color: var(--text-secondary);
  font-size: 13px;
}

.dish-meta span {
  padding: 4px 10px;
  border-radius: 999px;
  background: var(--surface-muted);
}

.dish-image {
  width: 88px;
  height: 68px;
  border-radius: 16px;
  box-shadow: 0 12px 22px rgba(15, 23, 42, 0.12);
}

.score-cell {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10px;
}

.score-value {
  min-width: 92px;
  padding: 10px 14px;
  border-radius: 16px;
  background: linear-gradient(135deg, #f97316, #fb923c);
  color: #fff;
  font-size: 28px;
  font-weight: 800;
  line-height: 1;
  box-shadow: 0 14px 28px rgba(249, 115, 22, 0.24);
}

.score-bar {
  position: relative;
  width: 100%;
  height: 8px;
  border-radius: 999px;
  background: #fed7aa;
  overflow: hidden;
}

.score-bar-fill {
  display: block;
  height: 100%;
  border-radius: inherit;
  background: linear-gradient(90deg, #fb923c, #f97316);
}

.price-text {
  color: var(--text-primary);
  font-size: 18px;
  font-weight: 700;
}

.action-group {
  display: flex;
  justify-content: center;
  gap: 10px;
}

.ai-fab {
  position: fixed;
  right: 26px;
  bottom: 26px;
  z-index: 20;
  border: none;
  border-radius: 999px;
  padding: 14px 20px;
  background: linear-gradient(135deg, #f97316, #fb923c);
  color: #fff;
  font-size: 15px;
  font-weight: 700;
  box-shadow: 0 18px 35px rgba(249, 115, 22, 0.32);
  cursor: pointer;
}

.ai-panel {
  position: fixed;
  right: 24px;
  bottom: 24px;
  z-index: 30;
  display: flex;
  flex-direction: column;
  width: min(380px, calc(100vw - 24px));
  height: 560px;
  padding: 18px;
  border: 1px solid var(--border-soft);
  border-radius: 26px;
  background: color-mix(in srgb, var(--surface-bg) 92%, transparent);
  box-shadow: 0 30px 60px rgba(15, 23, 42, 0.2);
  backdrop-filter: blur(14px);
}

.ai-panel-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 12px;
  margin-bottom: 14px;
}

.ai-kicker {
  margin-bottom: 6px;
  color: var(--accent);
  font-size: 12px;
  font-weight: 700;
  letter-spacing: 0.14em;
}

.ai-panel-header h3 {
  margin: 0;
  font-size: 22px;
}

.ai-messages {
  flex: 1;
  overflow: auto;
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding-right: 4px;
}

.ai-message {
  max-width: 88%;
  padding: 12px 14px;
  border-radius: 18px;
  line-height: 1.7;
}

.ai-message-content {
  word-break: break-word;
}

.ai-message-content :deep(p) {
  margin: 0;
  white-space: normal;
}

.ai-message-content :deep(p + p),
.ai-message-content :deep(p + ul),
.ai-message-content :deep(p + ol),
.ai-message-content :deep(ul + p),
.ai-message-content :deep(ol + p),
.ai-message-content :deep(hr + p),
.ai-message-content :deep(h4 + p) {
  margin-top: 10px;
}

.ai-message-content :deep(h4) {
  margin: 0 0 10px;
  font-size: 15px;
  line-height: 1.5;
}

.ai-message-content :deep(ul),
.ai-message-content :deep(ol) {
  margin: 10px 0 0;
  padding-left: 20px;
}

.ai-message-content :deep(li + li) {
  margin-top: 6px;
}

.ai-message-content :deep(hr) {
  margin: 12px 0;
  border: none;
  border-top: 1px solid rgba(148, 163, 184, 0.28);
}

.ai-message-role {
  display: inline-block;
  margin-bottom: 6px;
  font-size: 12px;
  font-weight: 700;
}

.is-user {
  align-self: flex-end;
  background: linear-gradient(135deg, #f97316, #fb923c);
  color: #fff;
}

.is-assistant {
  align-self: flex-start;
  background: var(--surface-muted);
  color: var(--text-primary);
}

.ai-quick-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  margin: 14px 0;
}

.ai-input-area {
  padding-top: 12px;
  border-top: 1px solid var(--border-soft);
}

.ai-input-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-top: 10px;
  color: var(--text-secondary);
  font-size: 12px;
}

.ai-footer-actions {
  display: flex;
  gap: 8px;
}

.chat-panel-enter-active,
.chat-panel-leave-active {
  transition: all 0.22s ease;
}

.chat-panel-enter-from,
.chat-panel-leave-to {
  opacity: 0;
  transform: translateY(18px) scale(0.98);
}

@media (max-width: 960px) {
  .page-header,
  .main {
    padding-left: 18px;
    padding-right: 18px;
  }

  .page-header,
  .toolbar {
    flex-direction: column;
    align-items: stretch;
  }

  .user-panel,
  .toolbar-left,
  .toolbar-right {
    justify-content: space-between;
  }

  .hero-panel {
    grid-template-columns: 1fr;
  }

  .hero-stats {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 640px) {
  .page-title {
    font-size: 28px;
  }

  .hero-copy h2 {
    font-size: 24px;
  }

  .content-card,
  .hero-panel {
    padding: 18px;
  }

  .toolbar-left,
  .toolbar-right,
  .user-panel {
    flex-direction: column;
    align-items: stretch;
  }

  .action-group {
    flex-direction: column;
  }

  .ai-panel {
    right: 12px;
    bottom: 12px;
    width: calc(100vw - 24px);
    height: 72vh;
    padding: 14px;
  }

  .ai-fab {
    right: 16px;
    bottom: 16px;
  }

  .ai-input-footer {
    flex-direction: column;
    align-items: stretch;
    gap: 10px;
  }

  .ai-footer-actions {
    justify-content: stretch;
  }
}
</style>
