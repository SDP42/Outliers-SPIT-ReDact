import { apiClient } from './client'

export async function fetchOffers() {
  const res = await apiClient.get('/offers')
  return res.data
}
