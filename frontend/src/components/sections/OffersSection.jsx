import React, { useEffect, useMemo, useState } from 'react'
import { fetchOffers } from '../../api/offers'

const SEGMENT_OFFER_OPTIONS = {
  'Champions': [
    {
      title: 'VIP 15% + Early Access',
      description:
        'Reward your top customers with a 15% VIP discount, early access to new collections, and invite-only events.',
    },
    {
      title: 'Exclusive Bundle Offer',
      description: 'Curate premium bundles at a small discount to increase basket size for Champions.',
    },
  ],
  'Loyal Customers': [
    {
      title: 'Loyalty 10% Discount',
      description: 'A recurring 10% loyalty discount to keep purchase frequency high.',
    },
    {
      title: 'Points Multiplier Week',
      description: '2x or 3x loyalty points for a limited period to encourage repeat purchases.',
    },
  ],
  'Potential Loyalists': [
    {
      title: 'Welcome Back + Free Shipping',
      description: 'Free shipping plus a small discount to convert them into long-term loyal customers.',
    },
    {
      title: 'Try New Categories',
      description: 'Targeted cross-sell offers on adjacent product categories.',
    },
  ],
  'At-Risk': [
    {
      title: 'Win-back 20% Discount',
      description: 'Strong, time-limited discount to re-activate customers before they churn.',
    },
    {
      title: 'Feedback + Incentive',
      description: 'Ask for feedback with a coupon to understand why they stopped buying.',
    },
  ],
  'Hibernating': [
    {
      title: 'Reactivation 25% Discount',
      description: 'High-impact offer to bring dormant customers back into the funnel.',
    },
    {
      title: 'Dormant Clearance Sale',
      description: 'Exclusive clearance deals to move inventory while re-engaging this base.',
    },
  ],
  'New Customers': [
    {
      title: 'Welcome 15% Discount',
      description: 'First-purchase discount with clear messaging about value and trust.',
    },
    {
      title: 'Onboarding Journey',
      description: 'Multi-step onboarding emails with educational content and small incentives.',
    },
  ],
  Others: [
    {
      title: 'Standard Promotions',
      description: 'Generic promotions that keep the catalogue top-of-mind.',
    },
  ],
}

function OffersSection() {
  const [rows, setRows] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
   const [selectedOffer, setSelectedOffer] = useState(null)

  const load = async () => {
    try {
      const data = await fetchOffers()
      setRows(data)
    } catch (e) {
      setError('Failed to load offers')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    load()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const segmentStats = useMemo(() => {
    const stats = {}
    rows.forEach((r) => {
      if (!stats[r.segment]) {
        stats[r.segment] = { customers: 0, revenue: 0, offer_type: r.offer_type, offer_message: r.offer_message }
      }
      stats[r.segment].customers += 1
      stats[r.segment].revenue += r.monetary
    })
    return stats
  }, [rows])

  const topSegmentEntry = useMemo(() => {
    const entries = Object.entries(segmentStats)
    if (!entries.length) return null
    return entries.sort(([, a], [, b]) => b.revenue - a.revenue)[0]
  }, [segmentStats])

  if (loading) return <p>Loading offers...</p>
  if (error) return <p className="text-red-400">{error}</p>

  const handleRegenerate = () => {
    setLoading(true)
    load()
  }

  const [topSegment, topData] = topSegmentEntry || []

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-semibold">Offer Recommendations</h2>
          <p className="text-sm text-slate-400">AI-inspired, rule-based offers per segment.</p>
        </div>
        <button
          onClick={handleRegenerate}
          className="bg-emerald-500 hover:bg-emerald-400 text-slate-900 px-4 py-2 rounded-md text-sm font-medium"
        >
          Regenerate Offers
        </button>
      </div>

      {topSegment && (
        <div className="bg-gradient-to-r from-emerald-500 to-emerald-400 text-slate-900 rounded-xl p-5 shadow-lg">
          <h3 className="text-lg font-semibold mb-1">Top Segment: {topSegment}</h3>
          <p className="text-sm font-medium mb-2">Recommended Offer: {topData.offer_type}</p>
          <p className="text-sm">{topData.offer_message}</p>
          <p className="text-xs mt-3 opacity-80">
            Segment revenue: {topData.revenue.toFixed(2)} | Customers: {topData.customers}
          </p>
        </div>
      )}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {Object.entries(segmentStats).map(([segment, stat]) => {
          const offers = SEGMENT_OFFER_OPTIONS[segment] || SEGMENT_OFFER_OPTIONS.Others
          return (
            <div
              key={segment}
              className="bg-slate-900 border border-slate-800 rounded-xl p-4 space-y-2"
            >
              <h3 className="text-sm font-semibold">{segment}</h3>
              <p className="text-xs text-slate-400">
                Customers: {stat.customers} · Revenue: {stat.revenue.toFixed(2)}
              </p>
              <div className="space-y-1 mt-2">
                {offers.map((offer) => (
                  <button
                    key={offer.title}
                    onClick={() => setSelectedOffer({ segment, ...offer })}
                    className="w-full text-left text-xs bg-slate-800 hover:bg-slate-700 px-3 py-2 rounded-md"
                  >
                    <span className="font-medium">{offer.title}</span>
                  </button>
                ))}
              </div>
            </div>
          )
        })}
      </div>

      {selectedOffer && (
        <div className="bg-slate-900 border border-emerald-500/60 rounded-xl p-4 text-sm space-y-2">
          <div className="flex items-start justify-between">
            <div>
              <h3 className="text-sm font-semibold">Offer details</h3>
              <p className="text-xs text-slate-400">Segment: {selectedOffer.segment}</p>
            </div>
            <button
              onClick={() => setSelectedOffer(null)}
              className="text-xs text-slate-400 hover:text-slate-200"
            >
              Close
            </button>
          </div>
          <p className="font-medium">{selectedOffer.title}</p>
          <p>{selectedOffer.description}</p>
        </div>
      )}
    </div>
  )
}

export default OffersSection
