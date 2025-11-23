import { useRef } from 'react'
import { useFrame, Canvas } from '@react-three/fiber'
import * as THREE from 'three'

function AvatarSphere() {
  const meshRef = useRef()
  const timeRef = useRef(0)

  useFrame((state, delta) => {
    timeRef.current += delta
    
    if (meshRef.current) {
      meshRef.current.rotation.x = Math.sin(timeRef.current * 0.5) * 0.2
      meshRef.current.rotation.y += delta * 0.3
      
      // Pulsing effect
      const scale = 1 + Math.sin(timeRef.current * 2) * 0.1
      meshRef.current.scale.set(scale, scale, scale)
    }
  })

  return (
    <mesh ref={meshRef}>
      <sphereGeometry args={[1, 32, 32]} />
      <meshStandardMaterial
        color="#19D57A"
        emissive="#19D57A"
        emissiveIntensity={0.3}
        metalness={0.8}
        roughness={0.2}
      />
    </mesh>
  )
}

export default function AIAvatar() {
  return (
    <div className="w-16 h-16 relative">
      <Canvas
        camera={{ position: [0, 0, 3] }}
        gl={{ alpha: true }}
        style={{ width: '100%', height: '100%' }}
      >
        <ambientLight intensity={0.5} />
        <pointLight position={[5, 5, 5]} intensity={1} color="#19D57A" />
        <pointLight position={[-5, -5, -5]} intensity={0.5} color="#2E7CF6" />
        <AvatarSphere />
      </Canvas>
    </div>
  )
}

