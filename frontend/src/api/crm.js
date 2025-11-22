import { apiClient } from './client'

export async function fetchCrm() {
  const res = await apiClient.get('/crm')
  return res.data
}
