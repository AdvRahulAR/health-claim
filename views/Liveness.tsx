
import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { ScanFace, Camera, ShieldCheck, Lock, AlertCircle, RefreshCw } from 'lucide-react';
import { verifyLiveness } from '../services/geminiSimulator';

interface LivenessProps {
  onNext: () => void;
}

const Liveness: React.FC<LivenessProps> = ({ onNext }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [status, setStatus] = useState<'IDLE' | 'SCANNING' | 'VERIFIED' | 'FAILED'>('IDLE');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const startCamera = async () => {
      try {
        const mediaStream = await navigator.mediaDevices.getUserMedia({ video: { width: 480, height: 480 } });
        setStream(mediaStream);
        if (videoRef.current) {
          videoRef.current.srcObject = mediaStream;
        }
        // Auto-start scanning after delay
        setTimeout(() => triggerScan(), 1000);
      } catch (err) {
        setError("Camera access required for liveness check.");
      }
    };
    startCamera();

    return () => {
      if (stream) {
        stream.getTracks().forEach(track => track.stop());
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const triggerScan = async () => {
    if (!videoRef.current || !canvasRef.current || status === 'VERIFIED') return;
    
    setStatus('SCANNING');
    
    // Capture frame
    const context = canvasRef.current.getContext('2d');
    if (context && videoRef.current) {
        canvasRef.current.width = videoRef.current.videoWidth;
        canvasRef.current.height = videoRef.current.videoHeight;
        context.drawImage(videoRef.current, 0, 0, videoRef.current.videoWidth, videoRef.current.videoHeight);
        
        const base64Image = canvasRef.current.toDataURL('image/jpeg').split(',')[1];
        
        // Call Gemini
        const result = await verifyLiveness(base64Image);
        
        if (result.isLive) {
            setStatus('VERIFIED');
            setTimeout(onNext, 1200);
        } else {
            setStatus('FAILED');
            setError("Liveness check failed. Ensure good lighting and face the camera.");
        }
    }
  };

  const handleRetry = () => {
      setError(null);
      setStatus('IDLE');
      setTimeout(() => triggerScan(), 500);
  };

  return (
    <div className="max-w-3xl mx-auto flex flex-col items-center">
        
        {/* Hidden Canvas for Capture */}
        <canvas ref={canvasRef} className="hidden" />

        {/* Main Camera Container */}
        <div className="relative w-full max-w-[480px] aspect-[3/4] md:aspect-square bg-black rounded-3xl overflow-hidden border border-neutral-800 shadow-2xl">
            
            {/* Video Feed */}
            {stream ? (
                <video 
                    ref={videoRef} 
                    autoPlay 
                    playsInline 
                    muted 
                    className="w-full h-full object-cover opacity-80" 
                />
            ) : (
                <div className="w-full h-full flex flex-col items-center justify-center bg-neutral-900 text-neutral-500">
                    {error && status === 'IDLE' ? (
                        <>
                            <AlertCircle size={48} className="text-red-500 mb-4" />
                            <p className="text-sm">{error}</p>
                        </>
                    ) : (
                        <Camera size={48} className="animate-pulse" />
                    )}
                </div>
            )}

            {/* UI Overlays */}
            <div className="absolute inset-0 pointer-events-none flex flex-col items-center justify-center">
                
                {/* 1. The Face Frame with Subtle Breathing Glow */}
                <motion.div 
                    initial={{ scale: 0.9, opacity: 0 }}
                    animate={
                        status === 'SCANNING' ? { 
                            scale: [1, 1.02, 1],
                            borderColor: "rgba(20, 184, 166, 0.5)",
                            boxShadow: [
                                "0 0 0px rgba(20, 184, 166, 0)",
                                "0 0 30px rgba(20, 184, 166, 0.3)",
                                "0 0 0px rgba(20, 184, 166, 0)"
                            ]
                        } : status === 'VERIFIED' ? {
                            scale: 1,
                            borderColor: "#10b981",
                            boxShadow: "0 0 50px rgba(16, 185, 129, 0.4)"
                        } : status === 'FAILED' ? {
                            scale: 1,
                            borderColor: "#ef4444",
                            boxShadow: "0 0 20px rgba(239, 68, 68, 0.4)"
                        } : {
                            scale: 1,
                            borderColor: "rgba(255, 255, 255, 0.2)"
                        }
                    }
                    transition={{ 
                        duration: 3, 
                        repeat: status === 'SCANNING' ? Infinity : 0, 
                        ease: "easeInOut" 
                    }}
                    className={`relative w-64 h-64 md:w-72 md:h-72 rounded-[40px] border-4 transition-colors duration-500 backdrop-blur-[1px] ${
                        status === 'VERIFIED' ? 'border-emerald-500' : 
                        status === 'FAILED' ? 'border-red-500' : 'border-white/20'
                    }`}
                >
                    {/* Corner Makers */}
                    <div className="absolute top-4 left-4 w-4 h-4 border-t-2 border-l-2 border-white/50 rounded-tl-lg"></div>
                    <div className="absolute top-4 right-4 w-4 h-4 border-t-2 border-r-2 border-white/50 rounded-tr-lg"></div>
                    <div className="absolute bottom-4 left-4 w-4 h-4 border-b-2 border-l-2 border-white/50 rounded-bl-lg"></div>
                    <div className="absolute bottom-4 right-4 w-4 h-4 border-b-2 border-r-2 border-white/50 rounded-br-lg"></div>
                    
                    {/* Scanning Overlay: Soft Radial Pulse (instead of scan line) */}
                    {status === 'SCANNING' && (
                         <motion.div
                            animate={{ opacity: [0.1, 0.3, 0.1] }}
                            transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
                            className="absolute inset-0 bg-teal-500/10 rounded-[35px] blur-xl"
                         />
                    )}

                    {/* Verified Check */}
                    {status === 'VERIFIED' && (
                        <motion.div 
                            initial={{ scale: 0, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            className="absolute inset-0 flex items-center justify-center bg-emerald-500/10 rounded-[35px]"
                        >
                            <ShieldCheck size={64} className="text-emerald-400 drop-shadow-[0_0_10px_rgba(16,185,129,0.5)]" />
                        </motion.div>
                    )}

                    {/* Failed X */}
                    {status === 'FAILED' && (
                        <motion.div 
                            initial={{ scale: 0, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            className="absolute inset-0 flex items-center justify-center bg-red-500/10 rounded-[35px]"
                        >
                            <Lock size={64} className="text-red-400 drop-shadow-[0_0_10px_rgba(239,68,68,0.5)]" />
                        </motion.div>
                    )}
                </motion.div>

                {/* Status Text */}
                <div className="mt-12 text-center space-y-2 pointer-events-auto">
                    {status === 'FAILED' ? (
                        <button 
                            onClick={handleRetry}
                            className="inline-flex items-center gap-2 px-6 py-3 bg-red-900/50 border border-red-500 rounded-full hover:bg-red-900 hover:scale-105 transition-all cursor-pointer"
                        >
                            <RefreshCw size={16} className="text-white" />
                            <span className="text-sm font-bold tracking-wide text-white">Retry Check</span>
                        </button>
                    ) : (
                        <motion.div 
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            className="inline-flex items-center gap-2 px-4 py-2 bg-black/60 backdrop-blur-md border border-white/10 rounded-full"
                        >
                            {status === 'SCANNING' && <ScanFace size={16} className="text-teal-400 animate-pulse" />}
                            {status === 'VERIFIED' && <ShieldCheck size={16} className="text-emerald-400" />}
                            {status === 'IDLE' && <Camera size={16} className="text-neutral-400" />}
                            
                            <span className="text-sm font-bold tracking-wide text-white">
                                {status === 'IDLE' ? 'Align Face' : status === 'SCANNING' ? 'Verifying Liveness (Gemini Flash)...' : 'Identity Verified'}
                            </span>
                        </motion.div>
                    )}
                    
                    {status === 'SCANNING' && (
                        <p className="text-xs text-teal-500/70 font-mono animate-pulse">
                            Analyzing facial geometry...
                        </p>
                    )}
                    {error && <p className="text-red-400 text-xs mt-2">{error}</p>}
                </div>
            </div>
        </div>

        <div className="mt-8 flex items-center gap-3 text-neutral-500 text-xs font-mono">
            <Lock size={12} />
            <span>Biometric data is processed via Gemini Flash</span>
        </div>
    </div>
  );
};

export default Liveness;
