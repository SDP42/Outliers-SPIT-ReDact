import { apiClient } from './client'

export async function fetchCrm() {
  const res = await apiClient.get('/crm')
  return res.data
}

export async function fetchCrmSegments() {
  const res = await apiClient.get('/crm')
  return res.data
}

export async function fetchCustomerOffer(customerId) {
  const res = await apiClient.get('/customer_offer', {
    params: { customer_id: customerId },
  })
  return res.data
}
