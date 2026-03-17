import request, { API_BASE_URL } from '../utils/request'

export function login(data) {
  return request({
    url: '/user/login',
    method: 'post',
    data
  })
}

export function register(data) {
  return request({
    url: '/user/register',
    method: 'post',
    data
  })
}

export function getDishList() {
  return request({
    url: '/dish/list',
    method: 'get'
  })
}

export function getDishListAsc() {
  return request({
    url: '/dish/list2',
    method: 'get'
  })
}

export function addDish(data) {
  return request({
    url: '/dish/add',
    method: 'post',
    data
  })
}

export function deleteDish(id) {
  return request({
    url: `/dish/delete/${id}`,
    method: 'delete'
  })
}

export function addReview(data) {
  return request({
    url: '/review/add',
    method: 'post',
    data
  })
}

export function getReviewList(dishId) {
  return request({
    url: `/review/list/${dishId}`,
    method: 'get'
  })
}

export function deleteReview(reviewId) {
  return request({
    url: `/review/delete/${reviewId}`,
    method: 'delete'
  })
}

export function likeReview(data) {
  return request({
    url: '/review/like',
    method: 'put',
    data
  })
}

export function getAiChatId(userId) {
  const normalizedUserId = userId || localStorage.getItem('userId') || 'guest'
  const storageKey = `ai-chat-id:${normalizedUserId}`
  let chatId = localStorage.getItem(storageKey)

  if (!chatId) {
    chatId = `chat-${normalizedUserId}-${Date.now()}`
    localStorage.setItem(storageKey, chatId)
  }

  return chatId
}

export function clearAiChatId(userId) {
  const normalizedUserId = userId || localStorage.getItem('userId') || 'guest'
  localStorage.removeItem(`ai-chat-id:${normalizedUserId}`)
}

export async function streamAiChat(prompt, chatId, { onChunk, signal } = {}) {
  const token = localStorage.getItem('token')
  const query = new URLSearchParams({
    prompt,
    chatId
  })

  const response = await fetch(`${API_BASE_URL}/ai/chat?${query.toString()}`, {
    method: 'GET',
    headers: {
      Accept: 'text/html;charset=utf-8',
      ...(token ? { token } : {})
    },
    signal
  })

  if (!response.ok || !response.body) {
    const errorText = await response.text().catch(() => '')
    throw new Error(errorText || `AI 请求失败: ${response.status}`)
  }

  const reader = response.body.getReader()
  const decoder = new TextDecoder('utf-8')

  while (true) {
    const { done, value } = await reader.read()
    if (done) break

    const chunk = decoder.decode(value, { stream: true })
    if (chunk) {
      onChunk?.(chunk)
    }
  }

  const lastChunk = decoder.decode()
  if (lastChunk) {
    onChunk?.(lastChunk)
  }
}
