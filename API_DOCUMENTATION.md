# Vdish 接口文档

## 1. 文档说明

本文档基于当前前端项目实际接入的接口、你在开发过程中提供的后端接口定义，以及已确认的字段变更整理而成。

适用范围：

- 用户登录/注册
- 菜品列表与排行榜
- 菜品新增/删除
- 评论发布、查询、点赞、删除
- AI 助手对话接口

文档日期：2026-03-16  
项目名称：`Vdish`  
前端基础请求前缀：`/api`  
前端默认基础地址来源：

- `VITE_API_BASE_URL`
- 若未配置，则默认使用 `/api`

示例完整地址：

```text
https://your-domain.com/api
```

---

## 2. 认证说明

### 2.1 Token 传递方式

除登录、注册外，其余接口前端都会在请求头中携带：

```http
token: <用户登录后返回的 token>
```

### 2.2 免认证接口

- `POST /user/login`
- `POST /user/register`

---

## 3. 通用返回格式

### 3.1 业务接口统一返回格式

除 AI 接口外，项目中的普通业务接口按前端约定使用以下返回结构：

```json
{
  "code": 1,
  "data": null,
  "msg": null
}
```

字段说明：

- `code`: `1` 表示成功，非 `1` 表示失败
- `data`: 业务数据
- `msg`: 错误信息或提示信息

### 3.2 AI 接口返回格式

当前 AI 接口不是上述统一包装结构，而是直接返回：

- `Content-Type: text/html;charset=utf-8`
- 响应体为 `Flux<String>` 输出的文本流

也就是说，AI 接口前端要按“文本流”读取，而不是按 `{ code, data, msg }` 解析。

---

## 4. 数据模型

## 4.1 用户对象

根据前端实际使用字段推断，登录成功后至少返回：

```json
{
  "id": 1,
  "userName": "xiaole",
  "token": "xxxxxxxx"
}
```

字段说明：

- `id`: 用户 ID
- `userName`: 用户名
- `token`: 登录令牌

## 4.2 菜品对象

根据前端页面使用字段整理：

```json
{
  "id": 1,
  "name": "红烧狮子头",
  "description": "肉质扎实，酱汁浓郁，适合拌饭",
  "price": 12.5,
  "image": "https://example.com/dish.jpg",
  "score": 4.8,
  "canteenName": "一食堂",
  "canteenLocation": "二楼左侧窗口",
  "status": 1
}
```

字段说明：

- `id`: 菜品 ID
- `name`: 菜品名称
- `description`: 菜品描述
- `price`: 价格
- `image`: 图片地址
- `score`: 综合评分
- `canteenName`: 食堂名称
- `canteenLocation`: 食堂位置
- `status`: 状态，`1` 为在售，`0` 为停售

## 4.3 评论对象

你之前确认过评论查询接口已变更，返回中包含 `username`。当前实际使用评论结构如下：

```json
{
  "id": 2,
  "userId": 1,
  "username": "xiaole",
  "dishId": 3,
  "rating": 1,
  "content": "难吃死了",
  "likeCount": 1,
  "createTime": null,
  "updateTime": null
}
```

字段说明：

- `id`: 评论 ID
- `userId`: 评论用户 ID
- `username`: 评论用户名
- `dishId`: 对应菜品 ID
- `rating`: 评论评分
- `content`: 评论内容
- `likeCount`: 点赞数
- `createTime`: 创建时间
- `updateTime`: 更新时间

---

## 5. 接口总览

| 模块 | 方法 | 路径 | 说明 |
|---|---|---|---|
| 用户 | `POST` | `/user/login` | 用户登录 |
| 用户 | `POST` | `/user/register` | 用户注册 |
| 菜品 | `GET` | `/dish/list` | 菜品列表，评分降序 |
| 菜品 | `GET` | `/dish/list2` | 菜品列表，评分升序 |
| 菜品 | `POST` | `/dish/add` | 新增菜品 |
| 菜品 | `DELETE` | `/dish/delete/{id}` | 删除菜品 |
| 评论 | `POST` | `/review/add` | 发布评论 |
| 评论 | `GET` | `/review/list/{dishId}` | 查询指定菜品评论 |
| 评论 | `DELETE` | `/review/delete/{reviewId}` | 删除评论 |
| 评论 | `PUT` | `/review/like` | 评论点赞 |
| AI | `GET` | `/ai/chat` | AI 对话，按文本流返回 |

说明：

- 实际完整前缀为 `/api`，因此例如 AI 接口的完整路径为 `/api/ai/chat`

---

## 6. 用户接口

### 6.1 用户登录

`POST /user/login`

请求体：

```json
{
  "username": "xiaole",
  "password": "123456"
}
```

成功响应示例：

```json
{
  "code": 1,
  "data": {
    "id": 1,
    "userName": "xiaole",
    "token": "token-value"
  },
  "msg": null
}
```

前端用途：

- 保存 `token`
- 保存 `userId`
- 保存 `userName`

---

### 6.2 用户注册

`POST /user/register`

请求体：

```json
{
  "username": "xiaole",
  "password": "123456",
  "realName": "小乐",
  "studentId": "20260001"
}
```

成功响应示例：

```json
{
  "code": 1,
  "data": null,
  "msg": null
}
```

---

## 7. 菜品接口

### 7.1 获取菜品列表

`GET /dish/list`

说明：

- 用于主页排行榜默认排序
- 当前前端按“评分降序”理解和展示

请求参数：无

成功响应示例：

```json
{
  "code": 1,
  "data": [
    {
      "id": 1,
      "name": "红烧狮子头",
      "description": "肉质扎实，酱汁浓郁",
      "price": 12.5,
      "image": "https://example.com/a.jpg",
      "score": 4.8,
      "canteenName": "一食堂",
      "canteenLocation": "二楼左侧窗口",
      "status": 1
    }
  ],
  "msg": null
}
```

---

### 7.2 获取菜品列表（升序）

`GET /dish/list2`

说明：

- 与 `/dish/list` 请求方式和数据结构一致
- 当前前端将其视为“评分升序”

请求参数：无

成功响应：同 `/dish/list`

---

### 7.3 新增菜品

`POST /dish/add`

请求体：

```json
{
  "name": "红烧狮子头",
  "description": "肉质扎实，适合拌饭",
  "price": 12.5,
  "image": "https://example.com/dish.jpg",
  "status": 1,
  "canteenName": "一食堂",
  "canteenLocation": "二楼左侧窗口"
}
```

字段说明：

- `status`: `1` 在售，`0` 停售

成功响应示例：

```json
{
  "code": 1,
  "data": null,
  "msg": null
}
```

---

### 7.4 删除菜品

`DELETE /dish/delete/{id}`

路径参数：

- `id`: 菜品 ID

成功响应示例：

```json
{
  "code": 1,
  "data": null,
  "msg": null
}
```

---

## 8. 评论接口

### 8.1 发布评论

`POST /review/add`

请求体：

```json
{
  "userId": 1,
  "dishId": 3,
  "rating": 5,
  "content": "味道不错，分量也挺足",
  "likeCount": 1
}
```

说明：

- `userId` 来自当前登录用户
- `dishId` 为当前菜品 ID
- `likeCount` 为前端当前默认提交值，后端如有默认值也可忽略前端值

成功响应示例：

```json
{
  "code": 1,
  "data": null,
  "msg": null
}
```

---

### 8.2 查询指定菜品评论

`GET /review/list/{dishId}`

路径参数：

- `dishId`: 菜品 ID

成功响应示例：

```json
{
  "code": 1,
  "data": [
    {
      "id": 2,
      "userId": 1,
      "username": "xiaole",
      "dishId": 3,
      "rating": 1,
      "content": "难吃死了",
      "likeCount": 1,
      "createTime": null,
      "updateTime": null
    }
  ],
  "msg": null
}
```

变更说明：

- 此接口已从“仅返回 `userId`”调整为“同时返回 `username`”
- 当前前端优先显示 `username`

---

### 8.3 删除评论

`DELETE /review/delete/{reviewId}`

路径参数：

- `reviewId`: 评论 ID

成功响应示例：

```json
{
  "code": 1,
  "data": null,
  "msg": null
}
```

---

### 8.4 评论点赞

`PUT /review/like`

请求体：

```json
{
  "id": 2
}
```

说明：

- `id` 为评论 ID

成功响应示例：

```json
{
  "code": 1,
  "data": null,
  "msg": null
}
```

---

## 9. AI 接口

## 9.1 AI 对话

`GET /ai/chat`

完整后端映射：

```java
@RestController
@RequestMapping("/api/ai")
public class AiController {

    @GetMapping(value = "/chat", produces = "text/html;charset=utf-8")
    public Flux<String> chat(String prompt, String chatId) {
        return chatClient.prompt()
                .user(prompt)
                .advisors(a -> a.param(CONVERSATION_ID, chatId))
                .stream()
                .content();
    }
}
```

### 请求参数

| 参数名 | 类型 | 必填 | 说明 |
|---|---|---|---|
| `prompt` | `string` | 是 | 用户输入问题 |
| `chatId` | `string` | 是 | 会话 ID，用于区分不同用户上下文 |

请求示例：

```http
GET /api/ai/chat?prompt=推荐三道高性价比菜品&chatId=chat-1-1742088888888
token: xxxxx
Accept: text/html;charset=utf-8
```

### 返回说明

- 响应类型：`text/html;charset=utf-8`
- 返回体：`Flux<String>`
- 前端按文本流逐块读取并拼接
- 该接口不是标准 `{ code, data, msg }` 包装格式

返回效果示例：

```text
推荐你尝试以下三道菜：
1. 红烧狮子头
2. 番茄炒蛋
3. 麻婆豆腐
```

### 会话机制说明

当前前端实现中：

- 每个用户拥有单独的会话 ID
- 会话 ID 规则：按用户 `userId` 持久化到 `localStorage`
- 同一用户重复提问时，会持续携带同一个 `chatId`
- 用户退出登录时，会清理对应 `chatId`

前端会话相关本地规则：

```text
ai-chat-id:<userId>
```

例如：

```text
ai-chat-id:1
```

---

## 10. 前端调用约定

## 10.1 普通接口

通过 Axios 实例发起，自动行为如下：

- 自动拼接基础地址 `/api`
- 自动为非免认证接口加上 `token` 请求头
- 默认超时 `15000ms`
- 自动校验 `code === 1`

## 10.2 AI 接口

AI 接口当前不走统一业务响应拦截，而是单独使用 `fetch` 读取文本流。

前端关键逻辑：

- 拼接 `prompt`
- 拼接 `chatId`
- 加入 `token`
- 逐块读取响应内容并追加到聊天框

---

## 11. 错误处理约定

普通接口：

- `code !== 1` 时，前端显示 `msg`
- 网络错误时显示统一异常提示

AI 接口：

- HTTP 非 `200` 时，前端读取错误文本并抛出异常
- 若流中断或失败，聊天窗口显示兜底失败提示

---

## 12. 当前接口与页面对应关系

| 页面 | 使用接口 |
|---|---|
| 登录页 `Login.vue` | `POST /user/login` |
| 注册页 `Register.vue` | `POST /user/register` |
| 主页排行榜 `Dishes.vue` | `GET /dish/list`、`GET /dish/list2`、`DELETE /dish/delete/{id}`、`GET /ai/chat` |
| 菜品详情 `DishDetail.vue` | `GET /dish/list`、`GET /review/list/{dishId}`、`POST /review/add`、`PUT /review/like`、`DELETE /review/delete/{reviewId}` |
| 添加菜品 `AddDish.vue` | `POST /dish/add` |
| 接口测试页 `ApiTest.vue` | `GET /dish/list`、`GET /ai/chat` |

---

## 13. 变更记录

### 2026-03-16

- AI 接口最终采用：
  - `GET /api/ai/chat`
  - 参数：`prompt`、`chatId`
  - 返回：`Flux<String>` 文本流
- 前端已改为按用户维度维护独立 `chatId`

### 历史变更汇总

- 评论查询接口 `/review/list/{dishId}` 已增加 `username` 字段，前端已从显示 `userId` 改为优先显示 `username`
- 菜品排行榜新增升序接口 `/dish/list2`
- AI 接口经历过以下阶段：
  - 统一返回结构版本
  - 纯字符串版本
  - `SseEmitter` 版本
  - 当前 `Flux<String> + chatId` 版本

以本文档中的“当前接口定义”为准。

