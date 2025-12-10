import React, { useState, useEffect, useCallback } from 'react';
import Head from 'next/head';
import { useRouter } from 'next/router';
import HandDetector from '../components/HandDetector';
import HologramOverlay from '../components/HologramOverlay';
import { fetchBusinessContent } from '../lib/cms';
import { AnimatePresence } from 'framer-motion';

export async function getServerSideProps() {
  const content = await fetchBusinessContent();
  return { props: { content } };
}

export default function HoloPage({ content }) {
  const router = useRouter();
  const [triggered, setTriggered] = useState(false);
  const [detectionData, setDetectionData] = useState(null);

  const handleTrigger = (data) => {
    if (!triggered) { setDetectionData(data); setTriggered(true); }
  };
  
  const handleClose = useCallback(() => {
    setTriggered(false);
    setDetectionData(null);
  }, []);

  useEffect(() => {
    const handleEsc = (e) => { if (e.key === 'Escape') handleClose(); };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [handleClose]);

  return (
    <>
      <Head><title>HoloHand</title></Head>
      <main className="relative w-screen h-screen bg-black overflow-hidden">
        <div className="absolute top-0 left-0 right-0 z-20 p-6 flex justify-between items-center bg-gradient-to-b from-black/80 to-transparent">
          <div className="text-white font-bold tracking-widest text-xl">HOLO<span className="text-holo-500">HAND</span></div>
          <button onClick={() => router.push('/')} className="text-gray-400 hover:text-white text-sm uppercase tracking-wider">Exit</button>
        </div>
        <HandDetector onTrigger={handleTrigger} isPaused={triggered} />
        <AnimatePresence>{triggered && detectionData && (<HologramOverlay detectedData={detectionData} content={content} onClose={handleClose} />)}</AnimatePresence>
      </main>
    </>
  );
}