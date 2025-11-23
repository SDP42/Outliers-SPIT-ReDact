import { motion } from 'framer-motion'

export default function ViewToggle({ mode, onModeChange }) {
  return (
    <div className="flex items-center gap-2 p-1 rounded-lg" style={{
      background: 'rgba(18, 26, 24, 0.6)',
      border: '1px solid rgba(25, 213, 122, 0.2)',
    }}>
      <motion.button
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        onClick={() => onModeChange('2d')}
        className="px-4 py-2 rounded-md text-sm font-medium transition-all"
        style={{
          background: mode === '2d' 
            ? 'linear-gradient(135deg, #19D57A, #2E7CF6)' 
            : 'transparent',
          color: mode === '2d' ? '#0B1210' : '#8892b0',
        }}
      >
        2D View
      </motion.button>
      <motion.button
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        onClick={() => onModeChange('3d')}
        className="px-4 py-2 rounded-md text-sm font-medium transition-all"
        style={{
          background: mode === '3d' 
            ? 'linear-gradient(135deg, #19D57A, #2E7CF6)' 
            : 'transparent',
          color: mode === '3d' ? '#0B1210' : '#8892b0',
        }}
      >
        3D View
      </motion.button>
    </div>
  )
}

