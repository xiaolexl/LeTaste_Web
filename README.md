# 食堂菜品评分系统

基于 Vue 3 + Vite + Element Plus 的食堂菜品评分系统。

## 功能特性

- ✅ 用户注册/登录
- ✅ 菜品列表展示
- ✅ 添加菜品
- ✅ 删除菜品
- ✅ 菜品详情查看
- ✅ 发表评论
- ✅ 删除评论
- ✅ Token 自动管理

## 技术栈

- Vue 3 - 渐进式 JavaScript 框架
- Vite - 下一代前端构建工具
- Vue Router - 官方路由管理器
- Pinia - Vue 状态管理库
- Element Plus - 基于 Vue 3 的组件库
- Axios - HTTP 客户端

## API 接口

基础 URL: `https://unready-buck-anopisthographically.ngrok-free.dev/api`

### 统一返回格式
```json
{
    "code": 1,  // 1 成功 0 失败
    "data": null,  // 数据
    "msg": null  // 报错信息
}
```

## 安装步骤

### 1. 安装依赖

在项目根目录下执行：

```bash
npm install
```

如果遇到网络问题，可以使用淘宝镜像：

```bash
npm install --registry=https://registry.npmmirror.com
```

### 2. 启动开发服务器

```bash
npm run dev
```

启动成功后，浏览器会自动打开 `http://localhost:3000`

## 使用说明

### 1. 注册账号

访问首页后点击"立即注册"，填写以下信息：
- 用户名
- 密码（至少 6 位）
- 确认密码
- 真实姓名
- 学号

### 2. 登录

使用注册的用户名和密码登录系统。

### 3. 查看菜品

登录后自动进入菜品列表页面，可以查看所有菜品的详细信息。

### 4. 添加菜品

点击"添加菜品"按钮，填写菜品信息：
- 菜品名称
- 菜品描述
- 价格
- 图片 URL
- 食堂名称
- 食堂位置
- 状态（在售/停售）

### 5. 查看详情和评论

点击任意菜品的"查看详情"按钮，可以：
- 查看菜品详细信息
- 发表评论
- 查看其他用户的评论
- 删除自己的评论

### 6. 删除菜品

在菜品列表中点击"删除"按钮可以删除该菜品。

## 项目结构

```
Vdish/
├── index.html              # HTML 入口文件
├── package.json            # 项目依赖配置
├── vite.config.js          # Vite 配置文件
├── src/
│   ├── main.js            # 应用入口
│   ├── App.vue            # 根组件
│   ├── api/
│   │   └── index.js       # API 接口封装
│   ├── router/
│   │   └── index.js       # 路由配置
│   ├── utils/
│   │   └── request.js     # Axios 请求配置
│   └── views/
│       ├── Login.vue      # 登录页
│       ├── Register.vue   # 注册页
│       ├── Dishes.vue     # 菜品列表页
│       ├── DishDetail.vue # 菜品详情页
│       └── AddDish.vue    # 添加菜品页
```

## 常见问题

### Q: 依赖安装失败？
A: 尝试使用淘宝镜像：`npm install --registry=https://registry.npmmirror.com`

### Q: 启动失败？
A: 检查 Node.js 版本是否支持 Vite（建议 Node.js 16+）

### Q: API 请求失败？
A: 检查网络连接，确保能够访问 ngrok 地址

## 注意事项

1. 除登录注册外，所有请求都需要在 Headers 中添加 token
2. Token 会在登录后自动保存到 localStorage
3. 退出登录时会自动清除 token 和用户信息
4. 图片需要使用有效的 URL 地址

## 开发说明

- 开发端口：3000
- 生产构建：`npm run build`
- 预览构建：`npm run preview`
