# 食堂菜品评分系统 - Network Error 问题排查指南

## 🔍 问题诊断步骤

### 1. 使用浏览器开发者工具

按 F12 打开开发者工具，查看 Console 和 Network 标签页：

**Console（控制台）**
- 查看是否有红色错误信息
- 查看请求发送详情（带有 📤 图标的日志）
- 查看响应数据（带有 ✅ 或 ❌ 图标的日志）

**Network（网络）**
- 查看实际的 HTTP 请求
- 检查请求 URL 是否正确
- 检查请求头中是否包含 token
- 查看响应状态码和内容

### 2. 常见错误原因

#### ❌ Network Error
可能原因：
- 后端服务未启动
- ngrok 地址已失效（ngrok 每次重启都会生成新地址）
- 网络连接问题
- CORS 跨域限制

**解决方案：**
1. 确认后端服务器正在运行
2. 联系后端开发人员获取最新的 ngrok 地址
3. 在浏览器中直接访问 API 地址测试连通性

#### ❌ Token 无效
可能原因：
- Token 已过期
- Token 格式错误

**解决方案：**
1. 访问 `/api-test` 页面
2. 点击"清除 Token"按钮
3. 重新登录

#### ❌ CORS 跨域错误
可能原因：
- 后端未配置 CORS

**解决方案：**
1. 检查后端是否添加了 CORS 配置
2. 确保后端允许来自前端的请求

### 3. 使用 API 测试工具

访问 `http://localhost:5173/api-test` （假设前端运行在 5173 端口）

该工具会显示：
- 当前 API 配置
- Token 状态
- 接口测试结果
- 详细的错误信息

### 4. 验证后端 API

在浏览器中直接访问（需要先在登录接口获取 token）：
```
https://unready-buck-anopisthographically.ngrok-free.dev/api/dish/list
```

如果浏览器能访问，说明网络和地址都没问题。

### 5. 检查请求数据格式

登录时应该在 Console 看到类似输出：
```
🚀 开始登录，提交数据：{username: "zhangsan", password: "123456"}
📤 发送请求：{url: "...", method: "post", data: {...}, headers: {...}}
✅ 登录响应：{code: 1, data: {...}, msg: null}
```

### 6. 快速修复步骤

1. **清除浏览器缓存和 localStorage**
   ```javascript
   // 在 Console 中执行
   localStorage.clear()
   location.reload()
   ```

2. **重新启动前端项目**
   ```bash
   npm run dev
   ```

3. **更新 API 地址**（如果 ngrok 地址变化）
   - 修改 `src/utils/request.js` 中的 `API_BASE_URL`

## 📋 完整调试流程

1. 打开浏览器开发者工具（F12）
2. 清空 Console 和 Network 记录
3. 尝试登录
4. 查看 Console 中的日志输出
5. 查看 Network 中的实际请求
6. 根据错误信息定位问题

## 🆘 常见错误代码

| 错误代码 | 含义 | 解决方案 |
|---------|------|---------|
| Network Error | 网络错误 | 检查后端服务和网络 |
| ERR_CONNECTION_REFUSED | 连接被拒绝 | 后端未启动或地址错误 |
| ERR_NAME_NOT_RESOLVED | DNS 解析失败 | API 地址错误 |
| 401 Unauthorized | 未授权 | Token 无效或过期 |
| 403 Forbidden | 禁止访问 | 权限不足 |
| 404 Not Found | 资源不存在 | API 路径错误 |
| 500 Internal Server Error | 服务器错误 | 后端代码问题 |

## 📞 需要帮助时

提供以下信息以便快速定位问题：
1. Console 中的完整错误信息（截图）
2. Network 面板中失败请求的详细信息（截图）
3. 当前使用的 API 地址
4. 是否能看到后端返回的数据
