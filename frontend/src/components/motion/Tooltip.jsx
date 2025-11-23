import { motion, AnimatePresence } from 'framer-motion'
import { useState } from 'react'

export default function Tooltip({ children, content, delay = 0.3 }) {
  const [isVisible, setIsVisible] = useState(false)

  return (
    <div
      className="relative inline-block"
      onMouseEnter={() => setIsVisible(true)}
      onMouseLeave={() => setIsVisible(false)}
    >
      {children}
      <AnimatePresence>
        {isVisible && (
          <motion.div
            initial={{ opacity: 0, y: 5, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 5, scale: 0.95 }}
            transition={{
              type: 'spring',
              damping: 20,
              stiffness: 300,
              delay,
            }}
            className="absolute z-50 px-3 py-2 text-xs rounded-lg pointer-events-none"
            style={{
              background: 'rgba(18, 26, 24, 0.95)',
              backdropFilter: 'blur(12px)',
              border: '1px solid rgba(25, 213, 122, 0.3)',
              color: '#f8f5f2',
              boxShadow: '0 8px 32px rgba(0, 0, 0, 0.4)',
              bottom: '100%',
              left: '50%',
              transform: 'translateX(-50%)',
              marginBottom: '8px',
              whiteSpace: 'nowrap',
            }}
          >
            {content}
            <div
              className="absolute top-full left-1/2 -translate-x-1/2 w-0 h-0"
              style={{
                borderLeft: '6px solid transparent',
                borderRight: '6px solid transparent',
                borderTop: '6px solid rgba(25, 213, 122, 0.3)',
              }}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

