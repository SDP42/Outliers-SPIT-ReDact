import { motion } from 'framer-motion'

export default function HoverPulse({ children, className = '', scale = 1.02 }) {
  return (
    <motion.div
      whileHover={{
        scale,
        transition: {
          type: 'spring',
          damping: 14,
          stiffness: 120,
        },
      }}
      className={className}
    >
      {children}
    </motion.div>
  )
}

