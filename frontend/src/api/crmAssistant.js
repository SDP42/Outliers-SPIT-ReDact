import { apiClient } from './client'

export async function queryCRMAssistant(query, context = null) {
  const res = await apiClient.post('/crm/assistant', {
    query,
    context,
  })
  return res.data
}

