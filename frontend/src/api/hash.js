import { apiClient } from './client'

export async function fetchHashes() {
  const res = await apiClient.get('/hash')
  return res.data
}
