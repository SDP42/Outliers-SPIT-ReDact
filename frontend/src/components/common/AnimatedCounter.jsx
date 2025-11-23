import { useEffect, useRef } from 'react'
import { useInView } from 'framer-motion'
import CountUp from 'react-countup'

export default function AnimatedCounter({ 
  value, 
  duration = 2, 
  decimals = 0,
  prefix = '',
  suffix = '',
  className = '',
  style = {}
}) {
  const ref = useRef(null)
  const isInView = useInView(ref, { once: true, margin: '-100px' })

  return (
    <div ref={ref} className={className} style={style}>
      {isInView && (
        <CountUp
          start={0}
          end={value}
          duration={duration}
          decimals={decimals}
          prefix={prefix}
          suffix={suffix}
        />
      )}
    </div>
  )
}

