
import React, { useState, useRef, useEffect } from 'react';
import { CheckCircle, AlertOctagon, FileText, ArrowRight, ShieldCheck, XCircle, Info, Siren, Gavel, RotateCcw, Banknote, AlertCircle, Percent, MessageSquare, Send, Bot } from 'lucide-react';
import { ClaimData, AdjudicationResult, ChatMessage } from '../types';
import { sendChatQuery } from '../services/geminiSimulator';

interface DecisionProps {
  claimData: ClaimData;
  result?: AdjudicationResult;
  onRestart: () => void;
}

const Decision: React.FC<DecisionProps> = ({ claimData, result, onRestart }) => {
  const [chatHistory, setChatHistory] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
      if(scrollRef.current) {
          scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
      }
  }, [chatHistory]);

  if (!result) return null;

  const isApproved = result.status === 'APPROVED';
  const isPartial = result.status === 'PARTIALLY_APPROVED';
  const isRejected = result.status === 'REJECTED';
  
  const fraudScore = result.fraud_risk_score || 0;
  const fraudColor = fraudScore < 30 ? 'text-emerald-400' : fraudScore < 70 ? 'text-amber-400' : 'text-red-500';

  const handleSend = async () => {
      if(!input.trim()) return;
      
      const userMsg: ChatMessage = { role: 'user', text: input, timestamp: new Date() };
      setChatHistory(prev => [...prev, userMsg]);
      setInput('');
      setIsTyping(true);

      const { answer } = await sendChatQuery(userMsg.text, result);
      
      setIsTyping(false);
      setChatHistory(prev => [...prev, { role: 'model', text: answer, timestamp: new Date() }]);
  };

  return (
    <div className="animate-fade-in max-w-5xl mx-auto pb-10">
      
      {/* Header Decision Card */}
      <div className={`rounded-3xl p-8 mb-8 border-2 shadow-2xl relative overflow-hidden ${
          isApproved ? 'bg-teal-950/30 border-teal-500/50' : 
          isPartial ? 'bg-amber-950/30 border-amber-500/50' : 
          'bg-red-950/30 border-red-500/50'
      }`}>
          <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-6">
              <div className="flex items-center gap-6">
                  <div className={`p-4 rounded-full border-2 ${
                      isApproved ? 'bg-teal-500/20 border-teal-500 text-teal-400' :
                      isPartial ? 'bg-amber-500/20 border-amber-500 text-amber-400' :
                      'bg-red-500/20 border-red-500 text-red-400'
                  }`}>
                      {isApproved ? <CheckCircle size={40} /> : isPartial ? <Info size={40} /> : <AlertOctagon size={40} />}
                  </div>
                  <div>
                      <h2 className="text-3xl font-bold text-white mb-1">
                          {isApproved ? 'CLAIM APPROVED' : isPartial ? 'PARTIALLY APPROVED' : 'CLAIM REJECTED'}
                      </h2>
                      <div className="flex items-center gap-3">
                         <span className="text-neutral-400 text-sm font-mono">ID: {result.claim_id.slice(0,8)}</span>
                         <span className="text-neutral-600">•</span>
                         <span className="text-neutral-400 text-sm font-mono">{result.processing_time_seconds}s processing time</span>
                      </div>
                  </div>
              </div>
              <div className="text-right">
                  <p className="text-xs text-neutral-400 uppercase font-bold tracking-wider mb-1">Total Payable</p>
                  <p className="text-4xl font-bold text-white">₹{result.approved_amount.toLocaleString()}</p>
                  <p className="text-sm text-neutral-500 line-through decoration-red-500 decoration-2">₹{result.claimed_amount.toLocaleString()}</p>
              </div>
          </div>
          
          {/* Background Glow */}
          <div className={`absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] rounded-full blur-[100px] opacity-20 pointer-events-none ${
              isApproved ? 'bg-teal-500' : isPartial ? 'bg-amber-500' : 'bg-red-500'
          }`}></div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Left: Deductions & Ledger */}
          <div className="lg:col-span-2 space-y-6">
              
              {/* Deduction Ledger */}
              <div className="bg-neutral-900/50 border border-white/5 rounded-2xl overflow-hidden">
                  <div className="p-4 border-b border-white/5 flex justify-between items-center">
                     <h3 className="font-bold text-white flex items-center gap-2">
                        <FileText size={18} className="text-teal-400"/> Adjudication Ledger
                     </h3>
                  </div>
                  
                  {result.deductions.length === 0 ? (
                      <div className="p-8 text-center text-neutral-500">
                          <CheckCircle className="mx-auto mb-2 text-teal-500" size={24} />
                          <p>No deductions applied. Full claim amount approved.</p>
                      </div>
                  ) : (
                      <div className="divide-y divide-white/5">
                        {result.deductions.map((item, idx) => (
                            <div key={idx} className="p-4 hover:bg-white/5 transition-colors">
                                <div className="flex justify-between items-start mb-2">
                                    <span className="font-medium text-white">{item.item_name}</span>
                                    <span className="font-bold text-red-400">-₹{item.deducted_amount.toLocaleString()}</span>
                                </div>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                                    <div className="bg-red-950/20 p-2 rounded border border-red-500/10">
                                        <span className="text-red-300 font-semibold block mb-1">Reason</span>
                                        <span className="text-red-200/70">{item.reason}</span>
                                    </div>
                                    <div className="bg-neutral-800/50 p-2 rounded border border-white/5">
                                        <span className="text-neutral-400 font-semibold block mb-1">Policy Clause</span>
                                        <span className="text-neutral-300 font-mono">{item.policy_clause}</span>
                                    </div>
                                </div>
                            </div>
                        ))}
                      </div>
                  )}
              </div>

              {/* Chat Interface (New Feature) */}
              <div className="bg-neutral-900/50 border border-white/5 rounded-2xl overflow-hidden flex flex-col h-[400px]">
                  <div className="p-4 border-b border-white/5 bg-neutral-900">
                      <h3 className="font-bold text-white flex items-center gap-2">
                          <Bot size={18} className="text-teal-400"/> Ask ClaimGuard
                      </h3>
                      <p className="text-xs text-neutral-500">Ask why items were deducted or about policy limits.</p>
                  </div>
                  
                  <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-4">
                      {chatHistory.length === 0 && (
                          <div className="text-center text-neutral-600 mt-12">
                              <MessageSquare size={32} className="mx-auto mb-2 opacity-50" />
                              <p className="text-sm">Why was my claim partially approved?</p>
                          </div>
                      )}
                      {chatHistory.map((msg, i) => (
                          <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                              <div className={`max-w-[80%] rounded-xl p-3 text-sm ${
                                  msg.role === 'user' 
                                  ? 'bg-teal-900/50 text-white border border-teal-500/20' 
                                  : 'bg-neutral-800 text-neutral-300 border border-white/5'
                              }`}>
                                  {msg.text}
                              </div>
                          </div>
                      ))}
                      {isTyping && (
                          <div className="flex justify-start">
                              <div className="bg-neutral-800 rounded-xl p-3 flex gap-1">
                                  <div className="w-1.5 h-1.5 bg-neutral-500 rounded-full animate-bounce"></div>
                                  <div className="w-1.5 h-1.5 bg-neutral-500 rounded-full animate-bounce delay-100"></div>
                                  <div className="w-1.5 h-1.5 bg-neutral-500 rounded-full animate-bounce delay-200"></div>
                              </div>
                          </div>
                      )}
                  </div>

                  <div className="p-3 border-t border-white/5 bg-neutral-900">
                      <div className="relative">
                          <input 
                              type="text" 
                              value={input}
                              onChange={(e) => setInput(e.target.value)}
                              onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                              placeholder="Ask a question about this claim..."
                              className="w-full bg-black border border-neutral-700 rounded-xl pl-4 pr-12 py-3 text-sm text-white focus:border-teal-500 focus:outline-none"
                          />
                          <button 
                              onClick={handleSend}
                              className="absolute right-2 top-1/2 -translate-y-1/2 p-2 bg-teal-500/10 hover:bg-teal-500/20 text-teal-400 rounded-lg transition-colors"
                          >
                              <Send size={16} />
                          </button>
                      </div>
                  </div>
              </div>
          </div>

          {/* Right: Scores & Context */}
          <div className="space-y-6">
              
              {/* Fraud Score Card */}
              <div className="bg-black border border-white/10 rounded-2xl p-6">
                  <h3 className="font-bold text-white flex items-center gap-2 mb-6">
                      <Siren size={18} className={fraudColor}/> Fraud Risk Assessment
                  </h3>
                  
                  <div className="relative pt-2 mb-6">
                      <div className="flex justify-between text-xs font-bold uppercase tracking-wider mb-2 text-neutral-500">
                          <span>Safe</span>
                          <span>Suspicious</span>
                          <span>Fraud</span>
                      </div>
                      <div className="h-3 bg-neutral-800 rounded-full overflow-hidden">
                          <div 
                            className={`h-full rounded-full transition-all duration-1000 ${
                                fraudScore < 50 ? 'bg-gradient-to-r from-emerald-500 to-emerald-400' : 'bg-gradient-to-r from-amber-500 to-red-600'
                            }`}
                            style={{ width: `${fraudScore}%` }}
                          ></div>
                      </div>
                      <div className="mt-4 text-center">
                          <span className={`text-4xl font-bold ${fraudColor}`}>{fraudScore}</span>
                          <span className="text-neutral-500 text-sm ml-1">/ 100</span>
                      </div>
                  </div>
              </div>

              {/* Policy Context */}
              {result.policy_metadata ? (
                <div className="bg-black border border-white/10 rounded-2xl p-6">
                    <h3 className="font-bold text-white flex items-center gap-2 mb-4">
                        <ShieldCheck size={18} className="text-purple-400"/> Policy Context
                    </h3>
                    <div className="space-y-4">
                        <div className="p-3 bg-neutral-900 rounded-lg border border-white/5">
                            <p className="text-[10px] text-neutral-500 uppercase font-bold mb-1">Active Plan</p>
                            <p className="font-medium text-white">{result.policy_metadata.plan_name}</p>
                        </div>
                        
                        <div className="grid grid-cols-2 gap-3">
                            <div className="p-3 bg-neutral-900 rounded-lg border border-white/5">
                                <div className="flex items-center gap-1.5 mb-1 text-neutral-500">
                                    <Banknote size={12} />
                                    <p className="text-[10px] uppercase font-bold">Sum Insured</p>
                                </div>
                                <p className="font-mono text-emerald-400 font-bold">₹{(result.policy_metadata.sum_insured/100000).toFixed(1)}L</p>
                            </div>
                            <div className="p-3 bg-neutral-900 rounded-lg border border-white/5">
                                <div className="flex items-center gap-1.5 mb-1 text-neutral-500">
                                    <Percent size={12} />
                                    <p className="text-[10px] uppercase font-bold">Co-Pay</p>
                                </div>
                                <p className="font-mono text-white font-bold">{result.policy_metadata.copay_percentage}%</p>
                            </div>
                        </div>

                         <div className="p-3 bg-neutral-900 rounded-lg border border-white/5">
                            <div className="flex items-center gap-1.5 mb-1 text-neutral-500">
                                <AlertCircle size={12} />
                                <p className="text-[10px] uppercase font-bold">Key Exclusions</p>
                            </div>
                            <div className="flex flex-wrap gap-1.5">
                                {result.policy_metadata.major_exclusions.slice(0, 3).map((ex, i) => (
                                    <span key={i} className="px-1.5 py-0.5 rounded bg-red-900/20 text-red-300 text-[10px] border border-red-500/20">
                                        {ex}
                                    </span>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>
              ) : (
                /* Fallback for old data structure if needed */
                <div className="bg-black border border-white/10 rounded-2xl p-6">
                     <h3 className="font-bold text-white flex items-center gap-2 mb-4">
                        <ShieldCheck size={18} className="text-purple-400"/> Policy Context
                    </h3>
                    <div className="p-3 bg-neutral-900 rounded-lg border border-white/5">
                          <p className="font-mono text-xs text-amber-400 leading-relaxed">{result.policySummary}</p>
                    </div>
                </div>
              )}

              <button 
                onClick={onRestart}
                className="w-full py-4 bg-white text-black font-bold rounded-xl hover:bg-neutral-200 transition-colors flex items-center justify-center gap-2 shadow-[0_0_20px_rgba(255,255,255,0.2)]"
              >
                  Start New Claim <RotateCcw size={18} />
              </button>
          </div>
      </div>
    </div>
  );
};

export default Decision;
