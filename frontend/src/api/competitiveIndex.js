import { apiClient } from "./client";

export async function getCompetitiveIndex(keywords = null, tickers = null) {
  const params = {};
  if (keywords) params.keywords = keywords;
  if (tickers) params.tickers = tickers;

  const res = await apiClient.get("/competitive_index", { params });
  return res.data;
}

export async function getCompetitiveImpact(keywords = null, tickers = null) {
  const params = {};
  if (keywords) params.keywords = keywords;
  if (tickers) params.tickers = tickers;

  const res = await apiClient.get("/competitive_index/impact", { params });
  return res.data;
}
