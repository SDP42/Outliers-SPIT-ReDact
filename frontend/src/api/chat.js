import { apiClient } from './client'

export async function sendChatMessage(question) {
  const res = await apiClient.post('/chat', { question })
  return res.data
}
