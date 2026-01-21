
import React from 'react';
import { motion } from 'framer-motion';
import { FileText, ShieldCheck, Zap, ArrowRight, BrainCircuit, Activity } from 'lucide-react';

interface LandingProps {
  onStart: () => void;
}

const Landing: React.FC<LandingProps> = ({ onStart }) => {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center relative overflow-hidden bg-black px-4 font-sans">
      
      {/* Background */}
      <div className="absolute inset-0 w-full h-full pointer-events-none">
         <div className="absolute top-[-10%] left-[-10%] w-[600px] h-[600px] bg-teal-900/20 rounded-full mix-blend-screen filter blur-[120px] animate-blob"></div>
         <div className="absolute bottom-[-10%] right-[-10%] w-[600px] h-[600px] bg-emerald-900/20 rounded-full mix-blend-screen filter blur-[120px] animate-blob animation-delay-2000"></div>
         <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20 brightness-100 contrast-150"></div>
      </div>

      <div className="z-10 max-w-5xl w-full text-center space-y-12 py-12">
        
        {/* Hero */}
        <motion.div 
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="flex flex-col items-center"
        >
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-teal-950/30 border border-teal-500/20 backdrop-blur-md mb-8">
                <BrainCircuit size={14} className="text-teal-400" />
                <span className="text-xs font-bold text-teal-200 tracking-widest uppercase">Powered by Gemini 3.0 Pro</span>
            </div>

            <h1 className="text-5xl md:text-8xl font-bold tracking-tight mb-6 text-white leading-tight">
                HealthClaim<span className="text-teal-500">.AI</span>
            </h1>
            <p className="text-xl md:text-2xl text-neutral-400 max-w-3xl mx-auto font-light leading-relaxed">
                The <span className="text-white font-medium">Claim-Kill-Switch</span> for modern insurers.
                <br/>
                Instant adjudication. Zero backlog. 100% Audit trail.
            </p>
        </motion.div>

        {/* Features */}
        <motion.div 
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2, duration: 0.8 }}
            className="grid grid-cols-1 md:grid-cols-3 gap-6 text-left"
        >
            {[
                { icon: Zap, title: "Gemini 3 Flash", desc: "Instantly extracts 100+ data points from messy hospital bills (OCR)." },
                { icon: BrainCircuit, title: "Deep Reasoning", desc: "Understands policy 'fine print', exclusions, and sub-limits better than a human." },
                { icon: ShieldCheck, title: "Binary Decision", desc: "Outputs a definitive PAY or DENY decision with specific clause citations." }
            ].map((feature, idx) => (
                <div key={idx} className="p-8 rounded-3xl bg-neutral-900/50 border border-white/5 backdrop-blur-sm hover:border-teal-500/30 transition-all duration-300">
                    <feature.icon className="w-10 h-10 text-teal-400 mb-6" strokeWidth={1.5} />
                    <h3 className="font-bold text-xl text-white mb-2">{feature.title}</h3>
                    <p className="text-sm text-neutral-400 leading-relaxed">{feature.desc}</p>
                </div>
            ))}
        </motion.div>

        {/* CTA */}
        <motion.div
             initial={{ opacity: 0, y: 20 }}
             animate={{ opacity: 1, y: 0 }}
             transition={{ delay: 0.4 }}
             className="pt-8"
        >
            <button 
                onClick={onStart}
                className="group relative inline-flex items-center justify-center gap-3 px-10 py-5 bg-teal-500 text-black hover:bg-teal-400 rounded-2xl font-bold text-lg transition-all shadow-[0_0_40px_-10px_rgba(20,184,166,0.4)] hover:shadow-[0_0_60px_-15px_rgba(20,184,166,0.6)]"
            >
                Launch Adjudicator
                <ArrowRight className="group-hover:translate-x-1 transition-transform" strokeWidth={2.5} />
            </button>
            
            <div className="mt-8 flex items-center justify-center gap-6 text-[10px] text-neutral-500 font-mono uppercase tracking-widest">
                <span className="flex items-center gap-2"><Activity size={12}/> HIPAA Compliant</span>
                <span>•</span>
                <span className="flex items-center gap-2"><FileText size={12}/> Supports PDF/JPG/TIFF</span>
            </div>
        </motion.div>
      </div>
    </div>
  );
};

export default Landing;
