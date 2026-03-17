<template>
  <div class="add-dish-container">
    <header class="page-header">
      <div>
        <p class="eyebrow">CREATE DISH</p>
        <h1 class="page-title">添加菜品</h1>
        <p class="page-subtitle">补充菜品信息后，这道菜会进入排行榜和详情页展示。</p>
      </div>
      <el-button @click="router.push('/dishes')">返回列表</el-button>
    </header>

    <main class="main">
      <section class="layout-grid">
        <aside class="guide-card">
          <span class="guide-badge">填写建议</span>
          <h2>把一条菜品信息写完整</h2>
          <p>图片、描述、价格和食堂位置越清楚，主页展示效果越好，用户也更容易做选择。</p>

          <div class="tip-list">
            <div class="tip-item">
              <span>1</span>
              <div>
                <strong>名称简洁明确</strong>
                <p>尽量使用大家在食堂窗口能直接看到的菜名。</p>
              </div>
            </div>
            <div class="tip-item">
              <span>2</span>
              <div>
                <strong>描述突出亮点</strong>
                <p>可以写口味、分量、适合人群或推荐理由。</p>
              </div>
            </div>
            <div class="tip-item">
              <span>3</span>
              <div>
                <strong>图片尽量清晰</strong>
                <p>主页和详情页都会展示图片，建议使用稳定可访问的链接。</p>
              </div>
            </div>
          </div>
        </aside>

        <el-card class="form-card">
          <template #header>
            <div class="form-head">
              <div>
                <h3>菜品信息</h3>
                <p>填写完成后即可提交。</p>
              </div>
            </div>
          </template>

          <el-form ref="dishFormRef" :model="dishForm" :rules="rules" label-position="top" class="dish-form">
            <div class="form-grid">
              <el-form-item label="菜品名称" prop="name">
                <el-input v-model="dishForm.name" placeholder="例如：红烧狮子头" />
              </el-form-item>

              <el-form-item label="价格" prop="price">
                <el-input-number v-model="dishForm.price" :min="0" :step="0.5" :precision="2" />
              </el-form-item>

              <el-form-item label="食堂名称" prop="canteenName">
                <el-input v-model="dishForm.canteenName" placeholder="例如：一食堂" />
              </el-form-item>

              <el-form-item label="食堂位置" prop="canteenLocation">
                <el-input v-model="dishForm.canteenLocation" placeholder="例如：二楼左侧窗口" />
              </el-form-item>
            </div>

            <el-form-item label="图片 URL" prop="image">
              <el-input v-model="dishForm.image" placeholder="请输入可以访问的图片地址" />
            </el-form-item>

            <el-form-item label="菜品描述" prop="description">
              <el-input
                v-model="dishForm.description"
                type="textarea"
                :rows="5"
                placeholder="描述这道菜的口味、分量、搭配建议或适合人群"
              />
            </el-form-item>

            <el-form-item label="售卖状态" prop="status">
              <el-radio-group v-model="dishForm.status">
                <el-radio :label="1">在售</el-radio>
                <el-radio :label="0">停售</el-radio>
              </el-radio-group>
            </el-form-item>

            <div class="form-actions">
              <el-button type="primary" :loading="loading" @click="handleSubmit">提交菜品</el-button>
              <el-button @click="router.push('/dishes')">取消</el-button>
            </div>
          </el-form>
        </el-card>
      </section>
    </main>
  </div>
</template>

<script setup>
import { reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { addDish } from '../api'

const router = useRouter()
const dishFormRef = ref()
const loading = ref(false)
const dishForm = reactive({
  name: '',
  description: '',
  price: 0,
  image: '',
  status: 1,
  canteenName: '',
  canteenLocation: ''
})

const rules = {
  name: [{ required: true, message: '请输入菜品名称', trigger: 'blur' }],
  description: [{ required: true, message: '请输入菜品描述', trigger: 'blur' }],
  price: [{ required: true, message: '请输入价格', trigger: 'change' }],
  image: [{ required: true, message: '请输入图片 URL', trigger: 'blur' }],
  canteenName: [{ required: true, message: '请输入食堂名称', trigger: 'blur' }],
  canteenLocation: [{ required: true, message: '请输入食堂位置', trigger: 'blur' }]
}

async function handleSubmit() {
  if (!dishFormRef.value) return

  const valid = await dishFormRef.value.validate().catch(() => false)
  if (!valid) return

  loading.value = true

  try {
    await addDish({
      ...dishForm,
      price: Number(dishForm.price)
    })
    ElMessage.success('添加成功')
    router.push('/dishes')
  } catch (error) {
    console.error('add dish failed:', error)
  } finally {
    loading.value = false
  }
}
</script>

<style scoped>
.add-dish-container {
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

.layout-grid {
  display: grid;
  grid-template-columns: minmax(260px, 0.72fr) minmax(0, 1.28fr);
  gap: 24px;
}

.guide-card {
  padding: 26px;
  border: 1px solid var(--border-soft);
  border-radius: 30px;
  background: linear-gradient(180deg, var(--surface-bg), var(--surface-muted));
  box-shadow: var(--shadow-soft);
}

.guide-badge {
  display: inline-flex;
  padding: 6px 12px;
  border-radius: 999px;
  background: var(--accent-soft);
  color: var(--accent);
  font-size: 12px;
  font-weight: 700;
}

.guide-card h2 {
  margin: 16px 0 10px;
  font-size: 28px;
  line-height: 1.25;
}

.guide-card p {
  color: var(--text-secondary);
  line-height: 1.8;
}

.tip-list {
  display: flex;
  flex-direction: column;
  gap: 16px;
  margin-top: 24px;
}

.tip-item {
  display: flex;
  gap: 14px;
  align-items: flex-start;
  padding: 16px;
  border-radius: 20px;
  background: var(--surface-strong);
  box-shadow: inset 0 0 0 1px var(--border-soft);
}

.tip-item span {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  border-radius: 12px;
  background: linear-gradient(135deg, #f97316, #fb923c);
  color: #fff;
  font-weight: 700;
}

.tip-item strong {
  display: block;
  margin-bottom: 6px;
}

.tip-item p {
  font-size: 14px;
}

.form-card {
  border: 1px solid var(--border-soft);
  border-radius: 30px;
  background: var(--surface-bg);
  box-shadow: var(--shadow-soft);
}

.form-head h3 {
  margin: 0;
  font-size: 24px;
}

.form-head p {
  margin-top: 8px;
  color: var(--text-secondary);
}

.dish-form {
  padding-top: 8px;
}

.form-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0 18px;
}

.form-actions {
  display: flex;
  gap: 12px;
  margin-top: 12px;
}

@media (max-width: 960px) {
  .page-header,
  .main {
    padding-left: 18px;
    padding-right: 18px;
  }

  .page-header,
  .layout-grid {
    grid-template-columns: 1fr;
    flex-direction: column;
  }

  .form-grid {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 640px) {
  .form-actions {
    flex-direction: column;
  }
}
</style>
