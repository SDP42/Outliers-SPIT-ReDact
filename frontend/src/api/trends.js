import { apiClient } from "./client";

export async function fetchTrends(sector = null, topN = 10) {
  const params = { top_n: topN };
  if (sector) {
    params.sector = sector;
  }
  const res = await apiClient.get("/trends", { params });
  return res.data;
}

export async function fetchTrendSectors() {
  const res = await apiClient.get("/trends/sectors");
  return res.data;
}
