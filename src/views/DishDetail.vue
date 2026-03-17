<template>
  <div class="dish-detail-container">
    <header class="detail-header">
      <div>
        <p class="eyebrow">DISH DETAIL</p>
        <h1 class="page-title">菜品详情</h1>
        <p class="page-subtitle">查看菜品信息、评分表现和用户评论。</p>
      </div>
      <el-button @click="router.push('/dishes')">返回列表</el-button>
    </header>

    <main class="main" v-loading="loading">
      <template v-if="dish">
        <section class="hero-card">
          <div class="image-panel">
            <el-image :src="dish.image" fit="cover" class="dish-image" />
          </div>

          <div class="summary-panel">
            <div class="title-row">
              <div>
                <span class="hero-badge">推荐指数</span>
                <h2>{{ dish.name }}</h2>
              </div>
              <div class="score-box">
                <span class="score-label">当前评分</span>
                <strong>{{ Number(dish.score || 0).toFixed(2) }}</strong>
              </div>
            </div>

            <p class="description">{{ dish.description || '暂无描述' }}</p>

            <div class="meta-grid">
              <div class="meta-card">
                <span>价格</span>
                <strong>¥{{ Number(dish.price || 0).toFixed(2) }}</strong>
              </div>
              <div class="meta-card">
                <span>食堂</span>
                <strong>{{ dish.canteenName || '未填写' }}</strong>
              </div>
              <div class="meta-card">
                <span>位置</span>
                <strong>{{ dish.canteenLocation || '未填写' }}</strong>
              </div>
              <div class="meta-card">
                <span>状态</span>
                <el-tag :type="dish.status === 1 ? 'success' : 'info'" round>
                  {{ dish.status === 1 ? '在售' : '停售' }}
                </el-tag>
              </div>
            </div>
          </div>
        </section>

        <section class="content-grid">
          <el-card class="panel-card review-form-card">
            <template #header>
              <div class="panel-head">
                <div>
                  <h3>发布评论</h3>
                  <p>分享你的真实体验，帮助其他人更快做选择。</p>
                </div>
              </div>
            </template>

            <el-form class="review-form" :model="reviewForm" label-position="top">
              <el-form-item label="评分">
                <el-rate v-model="reviewForm.rating" />
              </el-form-item>
              <el-form-item label="评论内容">
                <el-input
                  v-model="reviewForm.content"
                  type="textarea"
                  :rows="4"
                  placeholder="说说这道菜的味道、分量或者性价比..."
                />
              </el-form-item>
              <el-form-item>
                <el-button type="primary" @click="submitReview">提交评论</el-button>
              </el-form-item>
            </el-form>
          </el-card>

          <el-card class="panel-card review-list-card">
            <template #header>
              <div class="panel-head">
                <div>
                  <h3>用户评论</h3>
                  <p>{{ reviews.length }} 条评价正在帮助大家判断这道菜值不值得点。</p>
                </div>
              </div>
            </template>

            <div class="review-list">
              <el-empty v-if="reviews.length === 0" description="暂无评论" />

              <article v-for="review in reviews" :key="review.id" class="review-item">
                <div class="review-top">
                  <div>
                    <strong class="review-user">{{ review.username || review.userId }}</strong>
                    <div class="review-time">{{ review.createTime || '暂无时间' }}</div>
                  </div>
                  <el-rate :model-value="review.rating" disabled />
                </div>

                <p class="review-content">{{ review.content }}</p>

                <div class="review-bottom">
                  <span class="like-count">点赞数：{{ review.likeCount }}</span>
                  <div class="review-actions">
                    <el-button size="small" type="primary" plain @click="handleLikeReview(review)">
                      点赞
                    </el-button>
                    <el-button size="small" type="danger" plain @click="handleDeleteReview(review.id)">
                      删除
                    </el-button>
                  </div>
                </div>
              </article>
            </div>
          </el-card>
        </section>
      </template>

      <el-empty v-else description="未找到菜品信息" />
    </main>
  </div>
</template>

<script setup>
import { onMounted, reactive, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import { addReview, deleteReview, getDishList, getReviewList, likeReview } from '../api'

const router = useRouter()
const route = useRoute()
const dishId = Number(route.params.id)

const dish = ref(null)
const loading = ref(false)
const reviews = ref([])
const reviewForm = reactive({
  userId: Number(localStorage.getItem('userId') || 0),
  dishId,
  rating: 0,
  content: '',
  likeCount: 1
})

async function loadDish() {
  const cachedDish = sessionStorage.getItem('currentDish')
  if (cachedDish) {
    const parsedDish = JSON.parse(cachedDish)
    if (Number(parsedDish.id) === dishId) {
      dish.value = parsedDish
      return
    }
  }

  const res = await getDishList()
  dish.value = (res.data || []).find((item) => Number(item.id) === dishId) || null
}

async function loadReviews() {
  const res = await getReviewList(dishId)
  reviews.value = Array.isArray(res.data)
    ? res.data.map((review) => ({
        ...review,
        username: review.username || ''
      }))
    : []
}

async function submitReview() {
  if (!reviewForm.userId) {
    ElMessage.warning('用户信息缺失，请重新登录')
    return
  }

  if (!reviewForm.rating) {
    ElMessage.warning('请选择评分')
    return
  }

  if (!reviewForm.content.trim()) {
    ElMessage.warning('请输入评论内容')
    return
  }

  try {
    await addReview({
      ...reviewForm,
      dishId
    })
    ElMessage.success('评论成功')
    reviewForm.rating = 0
    reviewForm.content = ''
    await loadReviews()
  } catch (error) {
    console.error('add review failed:', error)
  }
}

async function handleLikeReview(review) {
  try {
    await likeReview({ id: review.id })
    ElMessage.success('点赞成功')
    await loadReviews()
  } catch (error) {
    console.error('like review failed:', error)
  }
}

async function handleDeleteReview(reviewId) {
  try {
    await ElMessageBox.confirm('确定要删除这条评论吗？', '提示', {
      type: 'warning'
    })

    await deleteReview(reviewId)
    ElMessage.success('删除成功')
    await loadReviews()
  } catch (error) {
    if (error !== 'cancel') {
      console.error('delete review failed:', error)
    }
  }
}

onMounted(async () => {
  loading.value = true

  try {
    await Promise.all([loadDish(), loadReviews()])
  } catch (error) {
    console.error('load detail failed:', error)
  } finally {
    loading.value = false
  }
})
</script>

<style scoped>
.dish-detail-container {
  min-height: 100vh;
  background: var(--app-bg);
  color: var(--text-primary);
}

.detail-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 24px;
  padding: 32px 40px 20px;
}

.eyebrow {
  margin-bottom: 8px;
  color: var(--accent);
  font-size: 12px;
  font-weight: 700;
  letter-spacing: 0.16em;
}

.page-title {
  margin: 0;
  font-size: 34px;
}

.page-subtitle {
  margin-top: 10px;
  color: var(--text-secondary);
}

.main {
  padding: 0 40px 40px;
}

.hero-card {
  display: grid;
  grid-template-columns: minmax(320px, 1fr) minmax(360px, 1.1fr);
  gap: 24px;
  margin-bottom: 24px;
  padding: 24px;
  border: 1px solid var(--border-soft);
  border-radius: 30px;
  background: linear-gradient(135deg, var(--surface-bg), var(--surface-muted));
  box-shadow: var(--shadow-soft);
}

.image-panel {
  min-height: 420px;
}

.dish-image {
  width: 100%;
  height: 100%;
  min-height: 420px;
  border-radius: 24px;
  box-shadow: 0 18px 32px rgba(15, 23, 42, 0.18);
}

.summary-panel {
  display: flex;
  flex-direction: column;
  gap: 18px;
}

.title-row {
  display: flex;
  justify-content: space-between;
  gap: 16px;
}

.hero-badge {
  display: inline-flex;
  margin-bottom: 10px;
  padding: 6px 12px;
  border-radius: 999px;
  background: var(--accent-soft);
  color: var(--accent);
  font-size: 12px;
  font-weight: 700;
}

.title-row h2 {
  margin: 0;
  font-size: 32px;
  line-height: 1.2;
}

.score-box {
  min-width: 132px;
  padding: 16px;
  border-radius: 22px;
  background: linear-gradient(135deg, #f97316, #fb923c);
  color: #fff;
  text-align: center;
  box-shadow: 0 16px 28px rgba(249, 115, 22, 0.28);
}

.score-label {
  display: block;
  margin-bottom: 8px;
  font-size: 12px;
  opacity: 0.9;
}

.score-box strong {
  font-size: 32px;
  line-height: 1;
}

.description {
  color: var(--text-secondary);
  line-height: 1.8;
}

.meta-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 14px;
}

.meta-card {
  display: flex;
  flex-direction: column;
  gap: 10px;
  min-height: 96px;
  padding: 16px;
  border-radius: 22px;
  background: var(--surface-strong);
  box-shadow: inset 0 0 0 1px var(--border-soft);
}

.meta-card span {
  color: var(--text-muted);
  font-size: 13px;
}

.meta-card strong {
  font-size: 20px;
}

.content-grid {
  display: grid;
  grid-template-columns: minmax(320px, 0.9fr) minmax(0, 1.3fr);
  gap: 24px;
}

.panel-card {
  border: 1px solid var(--border-soft);
  border-radius: 28px;
  background: var(--surface-bg);
  box-shadow: var(--shadow-soft);
}

.panel-head h3 {
  margin: 0;
  font-size: 22px;
}

.panel-head p {
  margin-top: 8px;
  color: var(--text-secondary);
  font-size: 14px;
}

.review-form {
  padding-top: 8px;
}

.review-list {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.review-item {
  padding: 18px;
  border: 1px solid var(--border-soft);
  border-radius: 20px;
  background: var(--surface-soft);
}

.review-top,
.review-bottom {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
}

.review-user {
  font-size: 16px;
}

.review-time {
  margin-top: 6px;
  color: var(--text-muted);
  font-size: 12px;
}

.review-content {
  margin: 14px 0;
  line-height: 1.8;
  color: var(--text-primary);
}

.like-count {
  color: var(--text-secondary);
}

.review-actions {
  display: flex;
  gap: 8px;
}

@media (max-width: 960px) {
  .detail-header,
  .main {
    padding-left: 18px;
    padding-right: 18px;
  }

  .detail-header,
  .title-row,
  .review-top,
  .review-bottom {
    flex-direction: column;
    align-items: stretch;
  }

  .hero-card,
  .content-grid {
    grid-template-columns: 1fr;
  }

  .meta-grid {
    grid-template-columns: 1fr;
  }
}
</style>
