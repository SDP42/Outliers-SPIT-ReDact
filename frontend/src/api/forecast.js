import { apiClient } from './client'

export async function fetchForecast() {
  const res = await apiClient.get('/forecast')
  return res.data
}

export async function fetchForecastFromDate(date, periods = 28) {
  const res = await apiClient.get('/forecast_from_date', {
    params: { date, periods },
  })
  return res.data
}
