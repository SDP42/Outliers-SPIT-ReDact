import React, { useRef, useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Canvas, useFrame } from "@react-three/fiber";
import { OrbitControls, Sphere, Box } from "@react-three/drei";
import { motion } from "framer-motion";

// 3D Data Sphere Component
function DataSphere({ mouse }) {
  const meshRef = useRef();
  const [hovered, setHovered] = useState(false);

  useFrame((state, delta) => {
    if (meshRef.current) {
      // Slow rotation
      meshRef.current.rotation.x += delta * 0.2;
      meshRef.current.rotation.y += delta * 0.3;

      // Mouse interaction
      if (mouse) {
        meshRef.current.rotation.y += mouse.x * 0.01;
        meshRef.current.rotation.x += mouse.y * 0.01;
      }

      // Hover effect
      if (hovered) {
        meshRef.current.rotation.y += delta * 0.5;
      }
    }
  });

  return (
    <group ref={meshRef}>
      <Sphere
        args={[2, 32, 32]}
        onPointerEnter={() => setHovered(true)}
        onPointerLeave={() => setHovered(false)}
      >
        <meshStandardMaterial
          color="#19D57A"
          emissive="#19D57A"
          emissiveIntensity={hovered ? 0.5 : 0.2}
          metalness={0.8}
          roughness={0.2}
          transparent
          opacity={0.8}
        />
      </Sphere>

      {/* Inner wireframe */}
      <Sphere args={[1.8, 16, 16]}>
        <meshBasicMaterial
          color="#2E7CF6"
          wireframe
          transparent
          opacity={0.3}
        />
      </Sphere>

      {/* Particles on hover */}
      {hovered && (
        <group>
          {[...Array(20)].map((_, i) => (
            <Box
              key={i}
              args={[0.05, 0.05, 0.05]}
              position={[
                (Math.random() - 0.5) * 4,
                (Math.random() - 0.5) * 4,
                (Math.random() - 0.5) * 4,
              ]}
            >
              <meshStandardMaterial
                color="#19D57A"
                emissive="#19D57A"
                emissiveIntensity={1}
              />
            </Box>
          ))}
        </group>
      )}
    </group>
  );
}

// 3D Scene
function Scene3D({ mouse }) {
  return (
    <Canvas camera={{ position: [0, 0, 8], fov: 60 }}>
      <ambientLight intensity={0.5} />
      <pointLight position={[10, 10, 10]} intensity={1} color="#19D57A" />
      <pointLight position={[-10, -10, -10]} intensity={0.8} color="#2E7CF6" />
      <directionalLight position={[0, 5, 5]} intensity={0.5} />
      <DataSphere mouse={mouse} />
      <OrbitControls
        enableZoom={false}
        enablePan={false}
        autoRotate
        autoRotateSpeed={0.5}
      />
    </Canvas>
  );
}

function LandingPage() {
  const navigate = useNavigate();
  const [mouse, setMouse] = useState({ x: 0, y: 0 });
  const [isExiting, setIsExiting] = useState(false);
  const [glowPosition, setGlowPosition] = useState({ x: 50, y: 50 });

  useEffect(() => {
    const handleMouseMove = (e) => {
      const x = (e.clientX / window.innerWidth) * 2 - 1;
      const y = -(e.clientY / window.innerHeight) * 2 + 1;
      setMouse({ x, y });

      // Update glow position with smooth transition
      setGlowPosition({
        x: (e.clientX / window.innerWidth) * 100,
        y: (e.clientY / window.innerHeight) * 100,
      });
    };

    window.addEventListener("mousemove", handleMouseMove);
    return () => window.removeEventListener("mousemove", handleMouseMove);
  }, []);

  const handleEnter = () => {
    setIsExiting(true);
    setTimeout(() => {
      // Check if user is logged in, redirect to dashboard or login
      const token = localStorage.getItem("cf_token");
      if (token) {
        navigate("/dashboard");
      } else {
        navigate("/login");
      }
    }, 600);
  };

  const taglines = [
    "⚡ Market-Aware Forecasting",
    "🔗 Blockchain Integrity",
    "🧠 Explainable AI Insights",
  ];

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: isExiting ? 0 : 1 }}
      exit={{ opacity: 0, y: -20 }}
      transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
      className="fixed inset-0 overflow-hidden"
      style={{
        background: "linear-gradient(135deg, #0B1210 0%, #0a192f 100%)",
      }}
    >
      {/* 3D Background */}
      <div className="absolute inset-0 z-0 opacity-40">
        <Scene3D mouse={mouse} />
      </div>

      {/* Parallax glow effects */}
      <motion.div
        className="absolute inset-0 z-0 pointer-events-none"
        animate={{
          background: `radial-gradient(circle at ${glowPosition.x}% ${glowPosition.y}%, rgba(25, 213, 122, 0.1) 0%, transparent 50%)`,
        }}
        transition={{ duration: 0.3, ease: "easeOut" }}
      />

      {/* Main Content */}
      <div className="relative z-10 flex items-center justify-center min-h-screen p-8">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, delay: 0.3, ease: [0.22, 1, 0.36, 1] }}
          className="text-center max-w-4xl mx-auto"
        >
          {/* Title */}
          <motion.h1
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8, delay: 0.5, ease: [0.22, 1, 0.36, 1] }}
            className="text-7xl md:text-8xl font-bold font-display mb-6"
            style={{
              background: "linear-gradient(135deg, #19D57A 0%, #2E7CF6 100%)",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
              backgroundClip: "text",
              letterSpacing: "0.02em",
              textShadow: "0 0 40px rgba(25, 213, 122, 0.3)",
            }}
          >
            ChainForecast
          </motion.h1>

          {/* Subtitle */}
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.8, delay: 0.8 }}
            className="text-xl md:text-2xl text-classic-slate mb-12 font-sans"
            style={{ color: "#8892b0" }}
          >
            AI-Powered Decision Intelligence for Retail, CRM & Market Prediction
          </motion.p>

          {/* CTA Button */}
          <motion.button
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 1.2, ease: [0.22, 1, 0.36, 1] }}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={handleEnter}
            className="relative px-12 py-4 text-lg font-semibold rounded-lg overflow-hidden group neon-outline"
            style={{
              background: "linear-gradient(135deg, #19D57A, #2E7CF6)",
              color: "#0B1210",
              border: "2px solid transparent",
            }}
          >
            <span className="relative z-10">Enter Platform</span>

            {/* Ripple effect */}
            <motion.span
              className="absolute inset-0 rounded-lg"
              style={{
                background: "rgba(255, 255, 255, 0.2)",
              }}
              initial={{ scale: 0, opacity: 1 }}
              whileTap={{ scale: 2, opacity: 0 }}
              transition={{ duration: 0.6 }}
            />

            {/* Hover glow */}
            <motion.span
              className="absolute inset-0 rounded-lg blur-xl"
              style={{
                background: "#2bf57a",
                opacity: 0,
              }}
              whileHover={{ opacity: 0.6 }}
              transition={{ duration: 0.3 }}
            />
          </motion.button>

          {/* Tagline Chips */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.8, delay: 1.5 }}
            className="mt-12 flex flex-wrap justify-center gap-4"
          >
            {taglines.map((tagline, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: 0.5,
                  delay: 1.7 + index * 0.1,
                  ease: [0.22, 1, 0.36, 1],
                }}
                whileHover={{ scale: 1.05, y: -2 }}
                className="px-6 py-3 rounded-full glass-card border border-accent-green/20 text-sm font-medium"
                style={{
                  background: "rgba(18, 26, 24, 0.6)",
                  backdropFilter: "blur(10px)",
                  color: "#f8f5f2",
                }}
              >
                {tagline}
              </motion.div>
            ))}
          </motion.div>
        </motion.div>
      </div>

      {/* Animated background particles */}
      <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none">
        {[...Array(30)].map((_, i) => (
          <motion.div
            key={i}
            className="absolute w-1 h-1 rounded-full"
            style={{
              background: i % 2 === 0 ? "#19D57A" : "#2E7CF6",
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
            }}
            animate={{
              y: [0, -100, 0],
              opacity: [0, 1, 0],
            }}
            transition={{
              duration: 3 + Math.random() * 2,
              repeat: Infinity,
              delay: Math.random() * 2,
              ease: "easeInOut",
            }}
          />
        ))}
      </div>
    </motion.div>
  );
}

export default LandingPage;
