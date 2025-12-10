import React, { useRef, useEffect, useState } from 'react';

/**
 * HandDetector
 * Handles Webcam, MediaPipe Hands, and Steadiness Logic.
 */
const HandDetector = ({ onTrigger, isPaused }) => {
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const [status, setStatus] = useState("Initializing...");
  const [permissionGranted, setPermissionGranted] = useState(false);

  // Steadiness Logic Refs
  const lastHandRef = useRef(null);
  const steadyStartTimeRef = useRef(0);
  const triggeredRef = useRef(false);

  // Lifecycle Safety Refs
  const isMounted = useRef(true);
  const handsRef = useRef(null);

  // Config
  const STEADY_THRESHOLD = 0.05; // 5% movement tolerance
  const TIME_TO_TRIGGER = 700; // ms

  useEffect(() => {
    let camera = null;
    isMounted.current = true;

    const onResults = (results) => {
      if (!isMounted.current || isPaused) return;

      const canvasCtx = canvasRef.current?.getContext('2d');
      if (!canvasCtx || !canvasRef.current) return;

      // 1. Draw Camera Feed
      canvasCtx.save();
      canvasCtx.clearRect(0, 0, canvasRef.current.width, canvasRef.current.height);
      canvasCtx.drawImage(results.image, 0, 0, canvasRef.current.width, canvasRef.current.height);

      if (results.multiHandLandmarks && results.multiHandLandmarks.length > 0) {
        const landmarks = results.multiHandLandmarks[0];
        // Attempt to read handedness if available (label is e.g. 'Left' or 'Right')
        const handednessLabel = (results.multiHandedness && results.multiHandedness[0] && results.multiHandedness[0].label) ? results.multiHandedness[0].label : 'Right';
        
        // Draw Skeleton
        if (window.drawConnectors && window.drawLandmarks) {
          window.drawConnectors(canvasCtx, landmarks, window.HAND_CONNECTIONS, { color: '#00f3ff', lineWidth: 2 });
          window.drawLandmarks(canvasCtx, landmarks, { color: '#ff0000', lineWidth: 1 });
        }

        // Calculate Bounding Box Center
        let sumX = 0, sumY = 0;
        landmarks.forEach(lm => { sumX += lm.x; sumY += lm.y; });
        const centerX = sumX / landmarks.length;
        const centerY = sumY / landmarks.length;

        checkSteadiness(centerX, centerY, landmarks, handednessLabel);
        
      } else {
        setStatus("No hand detected");
        resetSteadiness();
      }
      canvasCtx.restore();
    };

    const checkSteadiness = (x, y, landmarks, handedness = 'Right') => {
      if (triggeredRef.current) return;

      const now = Date.now();
      
      if (lastHandRef.current) {
        const dx = Math.abs(x - lastHandRef.current.x);
        const dy = Math.abs(y - lastHandRef.current.y);
        const dist = Math.sqrt(dx * dx + dy * dy);

        if (dist < STEADY_THRESHOLD) {
          if (steadyStartTimeRef.current === 0) {
            steadyStartTimeRef.current = now;
          }

          const elapsed = now - steadyStartTimeRef.current;
          const progress = Math.min(elapsed / TIME_TO_TRIGGER, 1);
          
          setStatus(`Holding... ${Math.floor(progress * 100)}%`);

          if (elapsed > TIME_TO_TRIGGER) {
             triggeredRef.current = true;
             setStatus("ANALYZING...");
             
             let fingers = 0;
             // Ensure expected landmark indices exist (MediaPipe returns 21 landmarks)
             if (Array.isArray(landmarks) && landmarks.length >= 21) {
              if (landmarks[8] && landmarks[6] && landmarks[8].y < landmarks[6].y) fingers++;
              if (landmarks[12] && landmarks[10] && landmarks[12].y < landmarks[10].y) fingers++;
              if (landmarks[16] && landmarks[14] && landmarks[16].y < landmarks[14].y) fingers++;
              if (landmarks[20] && landmarks[18] && landmarks[20].y < landmarks[18].y) fingers++;
             }

             onTrigger({
               fingers,
               handedness: handedness,
               confidence: 0.98
             });
          }
        } else {
          // Hand moved too much, reset timer but keep tracking position
          steadyStartTimeRef.current = 0;
          setStatus("Hold hand steady");
        }
      }
      
      // Always update last hand position for next comparison
      lastHandRef.current = { x, y };
    };

    const resetSteadiness = () => {
      steadyStartTimeRef.current = 0;
      lastHandRef.current = null;
    };

    const initMediaPipe = async () => {
      if (!isMounted.current) return;

      if (!window.Hands) {
        setTimeout(initMediaPipe, 100); 
        return;
      }

      const hands = new window.Hands({
        // FIX: Explicitly match the pinned version in _document.js
        locateFile: (file) => `https://cdn.jsdelivr.net/npm/@mediapipe/hands@0.4.1675462558/${file}`
      });
      handsRef.current = hands;

      hands.setOptions({
        maxNumHands: 1,
        modelComplexity: 1,
        minDetectionConfidence: 0.5,
        minTrackingConfidence: 0.5
      });

      hands.onResults(onResults);

      if (videoRef.current) {
        camera = new window.Camera(videoRef.current, {
          onFrame: async () => {
            if (isMounted.current && videoRef.current && !isPaused && handsRef.current) {
              try {
                await handsRef.current.send({ image: videoRef.current });
              } catch (err) {
                // Ignore transient errors
              }
            }
          },
          width: 640,
          height: 480 
        });
        
        try {
          await camera.start();
          if (isMounted.current) {
            setPermissionGranted(true);
            setStatus("Waiting for hand...");
          }
        } catch (e) {
          console.error(e);
          if (isMounted.current) setStatus("Camera permission denied");
        }
      }
    };

    initMediaPipe();

    return () => {
      isMounted.current = false;
      if (camera) camera.stop();
      if (handsRef.current) {
        handsRef.current.close();
        handsRef.current = null;
      }
    };
  }, [isPaused, onTrigger]);

  useEffect(() => {
    if (!isPaused) {
      triggeredRef.current = false;
      setStatus("Waiting for hand...");
    }
  }, [isPaused]);

  return (
    <div className="relative w-full h-full bg-black flex items-center justify-center overflow-hidden">
      <video ref={videoRef} className="hidden" playsInline muted />
      <canvas ref={canvasRef} width={640} height={480} className="absolute w-full h-full object-cover transform -scale-x-100 opacity-60" />
      <div className="absolute bottom-10 left-0 right-0 text-center pointer-events-none">
        <div className="inline-block px-4 py-2 bg-black/60 backdrop-blur-md rounded-full border border-holo-500/30 text-holo-500 font-mono text-sm shadow-[0_0_15px_rgba(0,243,255,0.2)]">
          STATUS: {status.toUpperCase()}
        </div>
      </div>
      {!permissionGranted && (
        <div className="absolute inset-0 bg-black flex flex-col items-center justify-center p-6 text-center z-50">
          <h2 className="text-2xl font-bold text-white mb-2">Camera Access Required</h2>
          <p className="text-gray-400 mb-4">HoloHand needs your webcam to detect gestures.</p>
        </div>
      )}
    </div>
  );
};

export default HandDetector;