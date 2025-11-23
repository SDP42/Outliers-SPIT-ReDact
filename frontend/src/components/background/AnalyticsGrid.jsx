import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'

function GridPlane() {
  const gridRef = useRef()
  const timeRef = useRef(0)

  useFrame((state, delta) => {
    timeRef.current += delta
    
    if (gridRef.current) {
      // Subtle camera drift
      const driftX = Math.sin(timeRef.current * 0.1) * 0.3
      const driftY = Math.cos(timeRef.current * 0.15) * 0.2
      
      // Mouse interaction (subtle tilt)
      const mouseX = (state.mouse.x * 0.5) * 0.5
      const mouseY = (state.mouse.y * 0.5) * 0.5
      
      gridRef.current.rotation.x = driftY + mouseY
      gridRef.current.rotation.y = driftX + mouseX
    }
  })

  return (
    <group ref={gridRef}>
      <gridHelper args={[50, 50, '#19D57A', '#2E7CF6']} />
    </group>
  )
}

function PulseLights() {
  const light1Ref = useRef()
  const light2Ref = useRef()
  const timeRef = useRef(0)

  useFrame((state, delta) => {
    timeRef.current += delta
    
    if (light1Ref.current) {
      // Green pulse (6-8s cycle)
      const greenIntensity = 0.1 + Math.sin(timeRef.current * 0.8) * 0.05
      light1Ref.current.intensity = greenIntensity
    }
    
    if (light2Ref.current) {
      // Gold/blue pulse (offset)
      const blueIntensity = 0.08 + Math.cos(timeRef.current * 0.7) * 0.04
      light2Ref.current.intensity = blueIntensity
    }
  })

  return (
    <>
      <pointLight
        ref={light1Ref}
        position={[10, 10, 10]}
        color="#19D57A"
        intensity={0.1}
        distance={50}
      />
      <pointLight
        ref={light2Ref}
        position={[-10, -10, -10]}
        color="#2E7CF6"
        intensity={0.08}
        distance={50}
      />
    </>
  )
}

export default function AnalyticsGrid() {
  return (
    <>
      <color attach="background" args={['#0B1210']} />
      <fog attach="fog" args={['#0B1210', 20, 50]} />
      <ambientLight intensity={0.12} />
      <GridPlane />
      <PulseLights />
    </>
  )
}

