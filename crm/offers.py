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
    rfm_with_offers["offer_type"] = offers.apply(lambda x: x.get("offer_type") if isinstance(x, dict) else None)
    rfm_with_offers["offer_message"] = offers.apply(lambda x: x.get("message") if isinstance(x, dict) else None)

    return rfm_with_offers
