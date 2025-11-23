from typing import Dict

import pandas as pd


SEGMENT_OFFERS: Dict[str, Dict[str, str]] = {
    "Champions": {
        "offer_type": "15% VIP Discount + Early Access",
        "message": "You are one of our best customers. Enjoy 15% VIP discount and early access to our new collection!",
    },
    "Loyal Customers": {
        "offer_type": "10% Loyalty Discount",
        "message": "Thank you for being loyal. Here is a 10% loyalty discount on your next purchase.",
    },
    "Potential Loyalists": {
        "offer_type": "Free Shipping + 5% Discount",
        "message": "You are on your way to VIP status! Enjoy free shipping and 5% off to try more of our range.",
    },
    "At-Risk": {
        "offer_type": "Win-back 20% Discount",
        "message": "We miss you! Come back with a 20% win-back discount valid for a limited time.",
    },
    "Hibernating": {
        "offer_type": "Reactivation 25% Discount",
        "message": "It has been a while. Reactivate your account with 25% off on selected items.",
    },
    "New Customers": {
        "offer_type": "Welcome 15% Discount",
        "message": "Welcome! Enjoy a 15% welcome discount on your first order with us.",
    },
    "Others": {
        "offer_type": "Standard Promo",
        "message": "Explore our latest products and offers curated just for you.",
    },
}


def attach_offers(rfm: pd.DataFrame) -> pd.DataFrame:
    """Attach recommended offers to an RFM segmentation table.

    Expects an `rfm` dataframe with a `segment` column as produced by
    `crm.rfm.compute_rfm`.
    """
    offers = rfm["segment"].map(SEGMENT_OFFERS)

    rfm_with_offers = rfm.copy()
    rfm_with_offers["offer_type"] = offers.apply(
        lambda x: x.get("offer_type") if isinstance(x, dict) else None
    )
    rfm_with_offers["offer_message"] = offers.apply(
        lambda x: x.get("message") if isinstance(x, dict) else None
    )

    return rfm_with_offers


def compute_personalised_offer(
    recency: float,
    frequency: float,
    monetary: float,
    segment: str,
) -> Dict[str, str]:
    """Compute a more granular, per-customer offer.

    This refines the base segment offer using monetary buckets and
    recency thresholds so that high-value or at-risk customers can
    receive stronger incentives.
    """

    base = SEGMENT_OFFERS.get(segment, SEGMENT_OFFERS["Others"])

    if "discount" in base["offer_type"]:
        digits = [int(s.rstrip("%")) for s in base["offer_type"].split() if s.rstrip("%").isdigit()]
        base_discount = max(digits) if digits else 5
    else:
        base_discount = 5

    discount = float(base_discount)
    reasons = []

    if monetary > 10000:
        discount += 5
        reasons.append("High monetary value customer (lifetime spend > 10,000).")
    elif monetary > 5000:
        discount += 3
        reasons.append("Strong monetary value customer (lifetime spend > 5,000).")

    if recency > 180:
        if discount < 25:
            discount = 25.0
        reasons.append("Long time since last purchase (recency > 180 days), win-back incentive applied.")
    elif recency > 90:
        if discount < 20:
            discount = 20.0
        reasons.append("Customer at risk of churning (recency > 90 days).")

    if segment == "Champions" and discount < 20:
        discount = 20.0
        reasons.append("Top-tier loyal customer (Champion segment).")

    discount = float(round(discount))

    offer_label = f"{int(discount)}% personalised discount"

    if reasons:
        message = base["message"] + " " + " ".join(reasons)
    else:
        message = base["message"]

    return {
        "discount_percent": str(int(discount)),
        "offer_type": offer_label,
        "message": message,
    }


def compute_loyalty_tokens(
    recency: float,
    frequency: float,
    monetary: float,
    segment: str,
) -> int:
    """Compute a simple ChainCoins-style loyalty balance.

    This simulates a blockchain-backed loyalty wallet by deterministically
    mapping RFM characteristics to a token balance.
    """

    base_tokens = int(max(monetary, 0) // 100)
    activity_bonus = max(int(frequency) - 1, 0) * 5

    segment_bonus = 0
    if segment == "Champions":
        segment_bonus = 50
    elif segment == "Loyal Customers":
        segment_bonus = 30
    elif segment == "Potential Loyalists":
        segment_bonus = 20
    elif segment in {"At-Risk", "Hibernating"}:
        segment_bonus = 10

    if recency < 30:
        recent_activity_bonus = 20
    elif recency < 90:
        recent_activity_bonus = 10
    else:
        recent_activity_bonus = 0

    tokens = base_tokens + activity_bonus + segment_bonus + recent_activity_bonus
    return int(max(tokens, 0))

