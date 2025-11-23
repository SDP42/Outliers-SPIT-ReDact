import { apiClient } from "./client";

export async function fetchOffers() {
  const res = await apiClient.get("/offers");
  return res.data;
}

export async function fetchOfferReasoning(
  segment,
  recency,
  frequency,
  monetary
) {
  const res = await apiClient.get("/offer_reasoning", {
    params: { segment, recency, frequency, monetary },
  });
  return res.data;
}
