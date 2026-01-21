
import React from 'react';
import { motion } from 'framer-motion';
import { Check, CircleDot, Shield } from 'lucide-react';
import { AppStep } from '../types';

interface StepLayoutProps {
  title: string;
  subtitle: string;
  currentStep: AppStep;
  children: React.ReactNode;
}

const steps = [
  { id: AppStep.INTAKE, label: 'Upload' },
  { id: AppStep.LIVENESS, label: 'Identity' },
  { id: AppStep.ADJUDICATION, label: 'Analysis' },
  { id: AppStep.DECISION, label: 'Verdict' },
];

const StepLayout: React.FC<StepLayoutProps> = ({ title, subtitle, currentStep, children }) => {
  return (
    <div className="min-h-screen w-full relative overflow-x-hidden bg-black text-slate-200 font-sans selection:bg-teal-500 selection:text-white">
       
       {/* Global Animated Background Mesh */}
       <div className="fixed inset-0 w-full h-full pointer-events-none z-0">
         <div className="absolute top-[-10%] left-[-10%] w-[500px] md:w-[800px] h-[500px] md:h-[800px] bg-teal-900/10 rounded-full mix-blend-screen filter blur-[80px] md:blur-[100px] animate-blob"></div>
         <div className="absolute top-[20%] right-[-20%] w-[400px] md:w-[600px] h-[400px] md:h-[600px] bg-emerald-900/10 rounded-full mix-blend-screen filter blur-[80px] md:blur-[100px] animate-blob animation-delay-2000"></div>
         <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-10 brightness-100 contrast-150"></div>
       </div>

       <div className="relative z-10 max-w-7xl mx-auto w-full px-4 md:px-6 py-6 md:py-8 flex flex-col min-h-screen">
            
            {/* Header / Stepper */}
            <div className="mb-6 md:mb-10">
                <div className="flex justify-between items-center relative max-w-xl mx-auto px-2">
                    {/* Track Line */}
                    <div className="absolute top-1/2 left-0 w-full h-0.5 bg-neutral-800 rounded-full -z-10">
                        <motion.div 
                            className="h-full bg-teal-500 shadow-[0_0_15px_rgba(20,184,166,0.5)]"
                            initial={{ width: '0%' }}
                            animate={{ width: `${(currentStep / (steps.length)) * 100}%` }}
                            transition={{ duration: 0.6, ease: "easeInOut" }}
                        />
                    </div>

                    {steps.map((step) => {
                        const isCompleted = currentStep > step.id;
                        const isCurrent = currentStep === step.id;
                        
                        return (
                            <div key={step.id} className="flex flex-col items-center gap-3 relative group cursor-default">
                                <motion.div 
                                    className={`w-8 h-8 md:w-10 md:h-10 rounded-full flex items-center justify-center transition-all duration-500 border-2 ${
                                        isCompleted ? 'bg-teal-500 border-teal-500 text-black' : 
                                        isCurrent ? 'bg-black border-teal-500 text-teal-400 shadow-[0_0_20px_rgba(20,184,166,0.3)] scale-110' : 
                                        'bg-black border-neutral-800 text-neutral-600'
                                    }`}
                                    whileHover={{ scale: 1.1 }}
                                >
                                    {isCompleted ? <Check size={16} strokeWidth={3} /> : <span className="text-[10px] md:text-xs font-bold font-mono">{step.id}</span>}
                                </motion.div>
                                <span className={`absolute top-10 md:top-12 text-[9px] md:text-[10px] font-bold uppercase tracking-widest transition-colors duration-300 hidden sm:block ${
                                    isCurrent ? 'text-white' : isCompleted ? 'text-teal-500' : 'text-neutral-700'
                                }`}>
                                    {step.label}
                                </span>
                            </div>
                        )
                    })}
                </div>
            </div>

            {/* Main Content Glass Card */}
            <motion.div
                key={currentStep}
                initial={{ opacity: 0, y: 20, filter: 'blur(10px)' }}
                animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                exit={{ opacity: 0, y: -20, filter: 'blur(10px)' }}
                transition={{ duration: 0.5, ease: "easeOut" }}
                className="flex-1 flex flex-col"
            >
                {/* Card Header */}
                <div className="mb-8 text-center">
                    <h2 className="text-3xl font-bold text-white tracking-tight flex items-center justify-center gap-3">
                        {title}
                    </h2>
                    <p className="text-neutral-400 text-sm mt-2">{subtitle}</p>
                </div>
                
                {/* Card Body */}
                <div className="flex-1">
                    {children}
                </div>
            </motion.div>

            {/* Footer */}
             <div className="mt-6 flex items-center justify-center gap-2 text-[10px] text-neutral-500 font-mono uppercase tracking-widest pb-4">
                <Shield size={10} />
                HealthClaim AI v1.0 // Gemini 3.0 Pro
            </div>
       </div>
    </div>
  );
};

export default StepLayout;
