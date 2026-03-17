<template>
  <div class="app-shell">
    <el-button class="theme-toggle" circle @click="toggleTheme">
      {{ isDark ? '昼' : '夜' }}
    </el-button>
    <router-view />
  </div>
</template>

<script setup>
import { onMounted, ref, watch } from 'vue'

const THEME_KEY = 'theme-mode'
const isDark = ref(false)

function applyTheme(darkMode) {
  document.documentElement.classList.toggle('dark-theme', darkMode)
  document.body.classList.toggle('dark-theme', darkMode)
}

function toggleTheme() {
  isDark.value = !isDark.value
}

onMounted(() => {
  const savedTheme = localStorage.getItem(THEME_KEY)
  isDark.value = savedTheme === 'dark'
  applyTheme(isDark.value)
})

watch(isDark, (value) => {
  localStorage.setItem(THEME_KEY, value ? 'dark' : 'light')
  applyTheme(value)
})
</script>

<style>
:root {
  color-scheme: light;
  --app-bg:
    radial-gradient(circle at top left, rgba(255, 196, 87, 0.28), transparent 28%),
    linear-gradient(180deg, #fff8ee 0%, #f6f8fc 38%, #eef2f7 100%);
  --page-bg: #f5f7fa;
  --surface-bg: rgba(255, 255, 255, 0.92);
  --surface-strong: #ffffff;
  --surface-muted: #fff7ed;
  --surface-soft: #f8fafc;
  --text-primary: #1f2937;
  --text-secondary: #6b7280;
  --text-muted: #9ca3af;
  --border-soft: rgba(148, 163, 184, 0.2);
  --shadow-soft: 0 20px 40px rgba(15, 23, 42, 0.08);
  --header-bg: rgba(255, 255, 255, 0.82);
  --header-shadow: 0 12px 28px rgba(15, 23, 42, 0.08);
  --accent: #f97316;
  --accent-soft: #fff1d6;
  --table-bg: rgba(255, 255, 255, 0.88);
  --table-header-bg: #fff7ed;
  --table-row-bg: rgba(255, 255, 255, 0.7);
  --table-row-hover: #fffaf3;
  --table-border: rgba(148, 163, 184, 0.18);
}

.dark-theme {
  color-scheme: dark;
  --app-bg:
    radial-gradient(circle at top left, rgba(249, 115, 22, 0.18), transparent 24%),
    linear-gradient(180deg, #111827 0%, #0f172a 45%, #020617 100%);
  --page-bg: #0f172a;
  --surface-bg: rgba(15, 23, 42, 0.86);
  --surface-strong: #111827;
  --surface-muted: #1e293b;
  --surface-soft: #172033;
  --text-primary: #e5eefb;
  --text-secondary: #94a3b8;
  --text-muted: #64748b;
  --border-soft: rgba(148, 163, 184, 0.16);
  --shadow-soft: 0 20px 40px rgba(2, 6, 23, 0.45);
  --header-bg: rgba(15, 23, 42, 0.78);
  --header-shadow: 0 16px 36px rgba(2, 6, 23, 0.4);
  --accent: #fb923c;
  --accent-soft: rgba(251, 146, 60, 0.16);
  --table-bg: rgba(15, 23, 42, 0.92);
  --table-header-bg: #1a2437;
  --table-row-bg: rgba(17, 24, 39, 0.86);
  --table-row-hover: #202c43;
  --table-border: rgba(148, 163, 184, 0.12);
}

* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

html,
body {
  min-height: 100%;
}

body {
  font-family: 'Microsoft YaHei', Arial, sans-serif;
  background: var(--app-bg);
  color: var(--text-primary);
  transition: background 0.25s ease, color 0.25s ease;
}

#app {
  width: 100%;
  min-height: 100vh;
}

.app-shell {
  position: relative;
  min-height: 100vh;
}

.theme-toggle {
  position: fixed;
  top: 18px;
  right: 18px;
  z-index: 2000;
  width: 46px;
  height: 46px;
  border: 1px solid var(--border-soft);
  background: var(--header-bg);
  color: var(--text-primary);
  box-shadow: var(--header-shadow);
  backdrop-filter: blur(10px);
}

.theme-toggle:hover {
  color: var(--accent);
  border-color: rgba(249, 115, 22, 0.35);
}

.el-card,
.el-descriptions,
.el-descriptions__body,
.el-input__wrapper,
.el-textarea__inner,
.el-input-number,
.el-input-number__decrease,
.el-input-number__increase,
.el-select__wrapper {
  border-color: var(--border-soft);
}

.el-form-item__label,
.el-descriptions__label,
.el-descriptions__content,
.el-radio__label,
.el-empty__description p {
  color: var(--text-primary);
}

.el-input__inner,
.el-textarea__inner {
  color: var(--text-primary);
}

.el-table,
.el-table__inner-wrapper,
.el-table__header-wrapper,
.el-table__body-wrapper,
.el-table__fixed,
.el-table__fixed-right,
.el-table__fixed-body-wrapper,
.el-table__fixed-header-wrapper {
  background: var(--table-bg) !important;
  color: var(--text-primary);
}

.el-table th.el-table__cell {
  background: var(--table-header-bg) !important;
  color: var(--text-primary) !important;
  border-bottom-color: var(--table-border) !important;
}

.el-table td.el-table__cell,
.el-table tr,
.el-table__body tr td.el-table__cell,
.el-table__fixed-body-wrapper tr td.el-table__cell {
  background: var(--table-row-bg) !important;
  color: var(--text-primary) !important;
  border-bottom-color: var(--table-border) !important;
}

.el-table__row:hover > td.el-table__cell,
.el-table__body tr.hover-row > td.el-table__cell,
.el-table__fixed-body-wrapper tr.hover-row > td.el-table__cell {
  background: var(--table-row-hover) !important;
}

.el-table__inner-wrapper::before,
.el-table__border-left-patch {
  background: var(--table-border) !important;
}
</style>
