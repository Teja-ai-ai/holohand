import React, { useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Torus, Icosahedron } from '@react-three/drei';
import { motion } from 'framer-motion';
import clsx from 'clsx';

const HoloObject = () => {
  const meshRef = useRef();
  useFrame((state, delta) => {
    if (meshRef.current) { meshRef.current.rotation.x += delta * 0.2; meshRef.current.rotation.y += delta * 0.5; }
  });
  return (
    <group>
      <Icosahedron ref={meshRef} args={[1.5, 0]} position={[0, 0, 0]}>
        <meshStandardMaterial color="#00f3ff" wireframe emissive="#00f3ff" emissiveIntensity={0.5} transparent opacity={0.8} />
      </Icosahedron>
      <Torus args={[2.5, 0.02, 16, 100]} rotation={[1.5, 0, 0]}><meshBasicMaterial color="#00f3ff" transparent opacity={0.3} /></Torus>
    </group>
  );
};

const ContentPanel = ({ data }) => (
  <div className="h-full flex flex-col gap-6">
    <div>
      <h3 className="text-holo-500 text-xs font-bold tracking-widest mb-3 uppercase border-b border-holo-500/30 pb-1">Latest Insights</h3>
      <div className="space-y-4">
        {data.newsletters.map((item) => (
          <a key={item._id} href={item.url} target="_blank" rel="noreferrer" className="block group cursor-pointer">
            <div className="text-white font-semibold group-hover:text-holo-500 transition-colors">{item.title}</div>
            <div className="text-gray-400 text-sm line-clamp-2">{item.excerpt}</div>
          </a>
        ))}
      </div>
    </div>
    <div>
      <h3 className="text-holo-500 text-xs font-bold tracking-widest mb-3 uppercase border-b border-holo-500/30 pb-1">Premium Ebooks</h3>
      <div className="space-y-4">
        {data.ebooks.map((item) => (
          <a key={item._id} href={item.url} target="_blank" rel="noreferrer" className="block p-3 border border-white/10 rounded hover:bg-white/5 transition-colors">
            <div className="text-white font-medium">{item.title}</div>
            <div className="text-xs text-holo-500 mt-1">Download PDF &rarr;</div>
          </a>
        ))}
      </div>
    </div>
  </div>
);

const HologramOverlay = ({ detectedData, onClose, content }) => {
  const isGood = detectedData.fingers >= 3;
  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-50 bg-black/90 backdrop-blur-sm flex items-center justify-center">
      <div className="absolute inset-0 bg-[linear-gradient(rgba(0,243,255,0.05)_1px,transparent_1px),linear-gradient(90deg,rgba(0,243,255,0.05)_1px,transparent_1px)] bg-[size:40px_40px] pointer-events-none" />
      <div className="relative w-full max-w-6xl h-[80vh] flex flex-col md:flex-row border border-holo-500/20 bg-black/50 rounded-lg overflow-hidden shadow-[0_0_50px_rgba(0,243,255,0.1)]">
        <div className="w-full md:w-1/2 relative h-1/2 md:h-full border-b md:border-b-0 md:border-r border-holo-500/20">
          <div className="absolute top-4 left-4 z-10 text-xs font-mono text-holo-500">
            <div>CONFIDENCE: {((detectedData.confidence || 0) * 100).toFixed(0)}%</div>
            <div>FINGERS DETECTED: {detectedData.fingers || 0}</div>
          </div>
          <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 z-10 pointer-events-none">
             <h1 className={clsx("text-4xl font-bold tracking-tighter text-center shadow-black drop-shadow-lg", isGood ? "text-white" : "text-red-400")}>
               {isGood ? "YOU ARE GOOD" : "KEEP TRYING"}
             </h1>
          </div>
          <Canvas camera={{ position: [0, 0, 5] }}>
            <ambientLight intensity={0.5} />
            <pointLight position={[10, 10, 10]} intensity={1} color="#00f3ff" />
            <HoloObject />
            <OrbitControls enableZoom={false} autoRotate autoRotateSpeed={0.5} />
          </Canvas>
        </div>
        <div className="w-full md:w-1/2 p-8 relative overflow-y-auto">
          <button onClick={onClose} className="absolute top-4 right-4 text-gray-500 hover:text-white transition-colors">X</button>
          <div className="mb-8">
            <h2 className="text-2xl font-light text-white mb-1">Analysis Complete</h2>
            <div className="h-0.5 w-12 bg-holo-500 mb-4"></div>
          </div>
          {isGood ? <ContentPanel data={content} /> : <div className="text-gray-500">Locked. Please show 3+ fingers.</div>}
        </div>
      </div>
      <div className="absolute bottom-8 text-center text-gray-600 text-xs font-mono">PRESS [ESC] TO CLOSE</div>
    </motion.div>
  );
};
export default HologramOverlay;