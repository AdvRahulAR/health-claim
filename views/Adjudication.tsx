
import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Scan, FileSearch, Scale, CheckCircle, Loader2, Shield, Banknote, AlertCircle } from 'lucide-react';
import { ClaimData, LogEntry, AdjudicationResult, ProcessingStep, PolicyMetadata } from '../types';
import { adjudicateClaim } from '../services/geminiSimulator';

interface AdjudicationProps {
  claimData: ClaimData;
  onNext: () => void;
  addLog: (log: LogEntry) => void;
  setAdjudicationResult: (result: AdjudicationResult) => void;
}

const Adjudication: React.FC<AdjudicationProps> = ({ claimData, onNext, addLog, setAdjudicationResult }) => {
  const [complete, setComplete] = useState(false);
  const [livePolicyMetadata, setLivePolicyMetadata] = useState<PolicyMetadata | null>(null);
  const [steps, setSteps] = useState<ProcessingStep[]>([
    { id: 1, label: "Bill OCR & Extraction", status: 'PENDING', detail: "Waiting for Gemini Flash..." },
    { id: 2, label: "Policy Contextualization", status: 'PENDING', detail: "Loading coverage documents..." },
    { id: 3, label: "Clause Matching (Deep Think)", status: 'PENDING', detail: "Analyzing exclusions..." },
    { id: 4, label: "Final Calculation", status: 'PENDING', detail: "Computing payable amount..." },
  ]);

  const updateStep = (id: number, status: string, detail?: string) => {
      setSteps(prev => prev.map(s => s.id === id ? { ...s, status: status as any, detail: detail || s.detail } : s));
  };

  useEffect(() => {
    const run = async () => {
        const { result, log } = await adjudicateClaim(
            claimData, 
            updateStep, 
            (meta) => setLivePolicyMetadata(meta) // Live callback
        );
        addLog(log);
        setAdjudicationResult(result);
        setComplete(true);
    };
    run();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="max-w-4xl mx-auto space-y-10 animate-fade-in pb-12">
        
        {/* Main Status Display */}
        <div className="text-center mb-10">
            <h2 className="text-2xl font-bold text-white mb-2">Adjudicating Claim...</h2>
            <p className="text-neutral-400 font-mono text-xs">SESSION_ID: {crypto.randomUUID().split('-')[0]}</p>
        </div>

        {/* Steps Visualization */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 relative">
            {/* Connecting Line (Desktop) */}
            <div className="hidden md:block absolute left-1/2 top-10 bottom-10 w-0.5 bg-neutral-800 -translate-x-1/2"></div>

            {steps.map((step, index) => {
                const isLeft = index % 2 === 0;
                return (
                    <motion.div 
                        key={step.id}
                        initial={{ opacity: 0, x: isLeft ? -20 : 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: index * 0.2 }}
                        className={`relative flex items-center gap-4 ${isLeft ? 'md:flex-row-reverse md:text-right' : 'md:flex-row'}`}
                    >
                        {/* Center Node */}
                        <div className={`absolute top-1/2 -translate-y-1/2 hidden md:flex items-center justify-center w-8 h-8 rounded-full border-4 border-black z-10 transition-colors duration-500 ${
                            isLeft ? 'right-[-18px]' : 'left-[-18px]'
                        } ${
                            step.status === 'PENDING' ? 'bg-neutral-800 border-neutral-800' :
                            step.status === 'PROCESSING' ? 'bg-teal-500 animate-pulse' :
                            step.status === 'FLAGGED' ? 'bg-amber-500' :
                            'bg-teal-500'
                        }`}></div>

                        <div className={`flex-1 p-5 rounded-2xl border transition-all duration-500 ${
                            step.status === 'PROCESSING' ? 'bg-teal-900/10 border-teal-500/50 shadow-[0_0_20px_rgba(20,184,166,0.1)]' :
                            step.status === 'COMPLETE' ? 'bg-neutral-900/50 border-teal-500/20' :
                            step.status === 'FLAGGED' ? 'bg-amber-900/10 border-amber-500/30' :
                            'bg-black border-neutral-800 opacity-50'
                        }`}>
                            <div className={`flex items-center gap-3 mb-2 ${isLeft ? 'md:flex-row-reverse' : ''}`}>
                                <div className={`p-2 rounded-lg ${
                                    step.status === 'PROCESSING' ? 'text-teal-400 bg-teal-900/20' : 
                                    step.status === 'FLAGGED' ? 'text-amber-400 bg-amber-900/20' :
                                    'text-neutral-500 bg-neutral-800'
                                }`}>
                                    {step.id === 1 && <Scan size={20} />}
                                    {step.id === 2 && <FileSearch size={20} />}
                                    {step.id === 3 && <Scale size={20} />}
                                    {step.id === 4 && <CheckCircle size={20} />}
                                </div>
                                <h3 className="font-bold text-white text-sm">{step.label}</h3>
                            </div>
                            <p className="text-xs text-neutral-400 font-mono leading-relaxed">{step.detail}</p>
                        </div>
                    </motion.div>
                );
            })}
        </div>

        {/* Live Policy Context (Appears as soon as metadata is extracted) */}
        {livePolicyMetadata && (
             <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-neutral-900/40 border border-white/10 rounded-2xl p-6 relative overflow-hidden"
             >
                <div className="absolute top-0 right-0 p-3">
                    <span className="text-[10px] font-bold uppercase tracking-widest text-neutral-500 bg-neutral-900 border border-neutral-800 px-2 py-1 rounded">Extracted Policy Context</span>
                </div>
                <div className="flex items-center gap-3 mb-4">
                    <Shield size={20} className="text-purple-400" />
                    <h3 className="font-bold text-white">{livePolicyMetadata.plan_name}</h3>
                </div>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                    <div className="bg-black/40 p-3 rounded-lg border border-white/5">
                        <span className="text-xs text-neutral-500 block mb-1">Sum Insured</span>
                        <span className="font-mono text-emerald-400 font-bold">₹{(livePolicyMetadata.sum_insured / 100000).toFixed(1)}L</span>
                    </div>
                    <div className="bg-black/40 p-3 rounded-lg border border-white/5">
                        <span className="text-xs text-neutral-500 block mb-1">Room Rent</span>
                        <span className="font-mono text-white text-xs">{livePolicyMetadata.room_rent_limit}</span>
                    </div>
                    <div className="bg-black/40 p-3 rounded-lg border border-white/5">
                        <span className="text-xs text-neutral-500 block mb-1">Co-Pay</span>
                        <span className="font-mono text-white">{livePolicyMetadata.copay_percentage}%</span>
                    </div>
                    <div className="bg-black/40 p-3 rounded-lg border border-white/5">
                        <span className="text-xs text-neutral-500 block mb-1">Exclusions</span>
                        <span className="font-mono text-red-300 text-xs truncate">{livePolicyMetadata.major_exclusions[0]}...</span>
                    </div>
                </div>
             </motion.div>
        )}

        {/* Gemini Activity Monitor */}
        <div className="bg-black rounded-xl border border-neutral-800 p-4 font-mono text-xs text-neutral-500 flex items-center justify-between">
            <div className="flex items-center gap-3">
                <Loader2 size={14} className={complete ? "" : "animate-spin text-teal-500"} />
                <span>{complete ? "PROCESS_COMPLETE" : "GEMINI_3_PRO_INFERENCE_RUNNING..."}</span>
            </div>
            <div className="flex gap-2">
                 <span className="bg-neutral-900 px-2 py-0.5 rounded text-neutral-300">Tokens: {complete ? '142k' : '...'}</span>
                 <span className="bg-neutral-900 px-2 py-0.5 rounded text-neutral-300">Latency: {complete ? '1.2s' : '...'}</span>
            </div>
        </div>

        <div className="flex justify-center pt-6">
            <button
                onClick={onNext}
                disabled={!complete}
                className={`px-12 py-4 rounded-xl font-bold text-lg tracking-wide transition-all ${
                    complete
                    ? 'bg-white text-black hover:bg-neutral-200 shadow-xl scale-105' 
                    : 'bg-neutral-900 text-neutral-600 cursor-wait'
                }`}
            >
                View Decision
            </button>
        </div>
    </div>
  );
};

export default Adjudication;
