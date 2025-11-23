import { motion } from 'framer-motion'

export default function SkeletonLoader({ className = '' }) {
  return (
    <div className={`animate-pulse ${className}`}>
      <div className="h-4 bg-slate-700 rounded w-3/4 mb-2"></div>
      <div className="h-4 bg-slate-700 rounded w-1/2 mb-2"></div>
      <div className="h-4 bg-slate-700 rounded w-5/6"></div>
    </div>
  )
}

export function ChartSkeleton() {
  return (
    <div className="glass-card p-6" style={{ minHeight: '400px' }}>
      <motion.div
        className="h-full w-full"
        animate={{
          background: [
            'linear-gradient(90deg, rgba(18, 26, 24, 0.4) 0%, rgba(25, 213, 122, 0.1) 50%, rgba(18, 26, 24, 0.4) 100%)',
            'linear-gradient(90deg, rgba(18, 26, 24, 0.4) 50%, rgba(25, 213, 122, 0.1) 100%, rgba(18, 26, 24, 0.4) 50%)',
            'linear-gradient(90deg, rgba(18, 26, 24, 0.4) 0%, rgba(25, 213, 122, 0.1) 50%, rgba(18, 26, 24, 0.4) 100%)',
          ],
        }}
        transition={{
          duration: 2,
          repeat: Infinity,
          ease: 'easeInOut',
        }}
        style={{
          backgroundSize: '200% 100%',
        }}
      />
    </div>
  )
}

