import { motion } from 'framer-motion'

const fadeSlideInVariants = {
  hidden: {
    opacity: 0,
    y: 12,
  },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      type: 'spring',
      damping: 16,
      stiffness: 130,
      ease: [0.22, 1, 0.36, 1],
    },
  },
}

export default function FadeSlideIn({ children, delay = 0, className = '' }) {
  return (
    <motion.div
      initial="hidden"
      animate="visible"
      variants={fadeSlideInVariants}
      transition={{ delay }}
      className={className}
    >
      {children}
    </motion.div>
  )
}

