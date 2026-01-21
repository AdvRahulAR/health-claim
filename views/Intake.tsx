
import React, { useState } from 'react';
import { Upload, FileText, X, Check, FileBadge, Receipt, Plus, Loader2, ScanFace, Calendar, MapPin, Hash, Phone } from 'lucide-react';
import { ClaimData, LogEntry, UploadedFile, PatientDetails } from '../types';
import { extractDocumentDetails } from '../services/geminiSimulator';

interface IntakeProps {
  claimData: ClaimData;
  setClaimData: React.Dispatch<React.SetStateAction<ClaimData>>;
  addLog: (log: LogEntry) => void;
  onNext: () => void;
}

const Intake: React.FC<IntakeProps> = ({ claimData, setClaimData, addLog, onNext }) => {
  const [dragActive, setDragActive] = useState<string | null>(null);
  const [isExtracting, setIsExtracting] = useState(false);

  const handleDrag = (e: React.DragEvent, category: string) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(category);
    } else if (e.type === "dragleave") {
      setDragActive(null);
    }
  };

  const fileToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => resolve((reader.result as string).split(',')[1]);
      reader.onerror = reject;
    });
  };

  const handleDrop = async (e: React.DragEvent, category: 'BILL' | 'POLICY') => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(null);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      await addFile(e.dataTransfer.files[0], category);
    }
  };

  const handleFileInput = async (e: React.ChangeEvent<HTMLInputElement>, category: 'BILL' | 'POLICY') => {
    if (e.target.files && e.target.files[0]) {
        await addFile(e.target.files[0], category);
    }
  };

  const addFile = async (file: File, category: 'BILL' | 'POLICY') => {
      const base64 = await fileToBase64(file);
      const newFile: UploadedFile = {
          id: crypto.randomUUID(),
          name: file.name,
          category,
          status: 'ready',
          base64,
          mimeType: file.type
      };
      
      setClaimData(prev => ({
          ...prev,
          files: [...prev.files.filter(f => f.category !== category), newFile]
      }));

      // Trigger Auto-Extraction for Bills
      if (category === 'BILL') {
        setIsExtracting(true);
        try {
            const result = await extractDocumentDetails(newFile);
            addLog(result.log);
            
            // Auto-populate
            setClaimData(prev => ({
                ...prev,
                patientName: result.patientName || prev.patientName,
                details: {
                    ...prev.details,
                    dob: result.details.dob || prev.details.dob,
                    idNumber: result.details.idNumber || prev.details.idNumber,
                    address: result.details.address || prev.details.address,
                    phone: result.details.phone || prev.details.phone
                }
            }));
        } catch(e) {
            console.error(e);
        } finally {
            setIsExtracting(false);
        }
      }
  };

  const removeFile = (category: string) => {
      setClaimData(prev => ({
          ...prev,
          files: prev.files.filter(f => f.category !== category)
      }));
  };

  const updateDetail = (field: keyof PatientDetails, value: string) => {
    setClaimData(prev => ({
        ...prev,
        details: { ...prev.details, [field]: value }
    }));
  };

  const isValidDate = (dateString: string) => {
    if (!dateString) return true; // allow empty to not error immediately
    return /^\d{4}-\d{2}-\d{2}$/.test(dateString);
  };

  const billFile = claimData.files.find(f => f.category === 'BILL');
  const policyFile = claimData.files.find(f => f.category === 'POLICY');
  const isReady = billFile && policyFile && claimData.patientName.length > 0 && claimData.details.idNumber.length > 0;

  return (
    <div className="space-y-8 animate-fade-in max-w-5xl mx-auto">
        
        {/* Patient Details Section */}
        <div className="bg-neutral-900/50 p-6 md:p-8 rounded-3xl border border-white/5 relative overflow-hidden">
            {isExtracting && (
                <div className="absolute inset-0 bg-black/60 backdrop-blur-sm z-20 flex items-center justify-center flex-col gap-3">
                    <Loader2 className="animate-spin text-teal-500" size={32} />
                    <p className="text-teal-400 font-mono text-xs animate-pulse">Gemini Flash: Extracting Identity Data...</p>
                </div>
            )}
            
            <div className="flex items-center gap-2 mb-6 text-neutral-400">
                <ScanFace size={18} className="text-teal-400" />
                <h3 className="text-sm font-bold uppercase tracking-widest">Patient Identity & Demographics</h3>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                    <label className="text-xs font-bold text-neutral-500">FULL NAME</label>
                    <input 
                        type="text" 
                        value={claimData.patientName}
                        onChange={(e) => setClaimData({...claimData, patientName: e.target.value})}
                        placeholder="e.g. John Wick"
                        className="w-full bg-black/50 border border-neutral-700 rounded-xl px-4 py-3 text-white focus:border-teal-500 focus:outline-none transition-colors"
                    />
                </div>
                
                <div className="space-y-2">
                    <label className="text-xs font-bold text-neutral-500 flex justify-between">
                        <span>DATE OF BIRTH</span>
                        {!isValidDate(claimData.details.dob) && <span className="text-red-500">Format: YYYY-MM-DD</span>}
                    </label>
                    <div className="relative">
                        <Calendar className="absolute left-4 top-1/2 -translate-y-1/2 text-neutral-500" size={16} />
                        <input 
                            type="text" 
                            value={claimData.details.dob}
                            onChange={(e) => updateDetail('dob', e.target.value)}
                            placeholder="YYYY-MM-DD"
                            className={`w-full bg-black/50 border rounded-xl pl-11 pr-4 py-3 text-white focus:outline-none transition-colors ${
                                !isValidDate(claimData.details.dob) && claimData.details.dob ? 'border-red-500' : 'border-neutral-700 focus:border-teal-500'
                            }`}
                        />
                    </div>
                </div>

                <div className="space-y-2">
                    <label className="text-xs font-bold text-neutral-500">ID / POLICY NUMBER</label>
                    <div className="relative">
                        <Hash className="absolute left-4 top-1/2 -translate-y-1/2 text-neutral-500" size={16} />
                        <input 
                            type="text" 
                            value={claimData.details.idNumber}
                            onChange={(e) => updateDetail('idNumber', e.target.value)}
                            placeholder="Required for Validation"
                            className="w-full bg-black/50 border border-neutral-700 rounded-xl pl-11 pr-4 py-3 text-white focus:border-teal-500 focus:outline-none transition-colors"
                        />
                    </div>
                </div>

                <div className="space-y-2">
                    <label className="text-xs font-bold text-neutral-500">PHONE NUMBER</label>
                    <div className="relative">
                        <Phone className="absolute left-4 top-1/2 -translate-y-1/2 text-neutral-500" size={16} />
                        <input 
                            type="text" 
                            value={claimData.details.phone}
                            onChange={(e) => updateDetail('phone', e.target.value)}
                            placeholder="+1 (555) 000-0000"
                            className="w-full bg-black/50 border border-neutral-700 rounded-xl pl-11 pr-4 py-3 text-white focus:border-teal-500 focus:outline-none transition-colors"
                        />
                    </div>
                </div>

                <div className="space-y-2 md:col-span-2">
                    <label className="text-xs font-bold text-neutral-500">RESIDENTIAL ADDRESS</label>
                    <div className="relative">
                        <MapPin className="absolute left-4 top-4 text-neutral-500" size={16} />
                        <textarea 
                            value={claimData.details.address}
                            onChange={(e) => updateDetail('address', e.target.value)}
                            placeholder="Full address extracted from document..."
                            className="w-full bg-black/50 border border-neutral-700 rounded-xl pl-11 pr-4 py-3 text-white focus:border-teal-500 focus:outline-none transition-colors min-h-[80px]"
                        />
                    </div>
                </div>
            </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            
            {/* Bill Upload */}
            <div className="space-y-3">
                 <div className="flex items-center justify-between">
                     <h3 className="text-sm font-bold text-white flex items-center gap-2">
                         <Receipt className="text-teal-400" size={18}/> Hospital Bill
                     </h3>
                     {billFile && <span className="text-[10px] text-teal-400 font-mono uppercase bg-teal-900/20 px-2 py-0.5 rounded border border-teal-500/20">Auto-Extract Active</span>}
                 </div>
                 
                 <div 
                    className={`relative h-56 border-2 border-dashed rounded-3xl transition-all duration-300 flex flex-col items-center justify-center p-6 ${
                        dragActive === 'BILL' ? 'border-teal-500 bg-teal-900/10' : 
                        billFile ? 'border-teal-500/30 bg-black/40' : 'border-neutral-700 hover:border-neutral-500 bg-black/20'
                    }`}
                    onDragEnter={(e) => handleDrag(e, 'BILL')}
                    onDragLeave={(e) => handleDrag(e, 'BILL')}
                    onDragOver={(e) => handleDrag(e, 'BILL')}
                    onDrop={(e) => handleDrop(e, 'BILL')}
                 >
                     {billFile ? (
                         <div className="text-center w-full">
                             <div className="w-12 h-12 bg-teal-900/30 rounded-xl flex items-center justify-center mx-auto mb-3 text-teal-400">
                                 <FileText size={24} />
                             </div>
                             <p className="text-sm font-medium text-white truncate max-w-[200px] mx-auto">{billFile.name}</p>
                             <button onClick={() => removeFile('BILL')} className="mt-4 text-xs text-red-400 hover:text-red-300 flex items-center justify-center gap-1 mx-auto">
                                 <X size={12} /> Remove
                             </button>
                         </div>
                     ) : (
                         <div className="text-center">
                             <input type="file" id="bill-upload" className="hidden" onChange={(e) => handleFileInput(e, 'BILL')} accept=".pdf,.jpg,.png" />
                             <label htmlFor="bill-upload" className="cursor-pointer">
                                 <div className="w-12 h-12 bg-neutral-800 rounded-full flex items-center justify-center mx-auto mb-3 text-neutral-400 hover:bg-neutral-700 transition-colors">
                                     <Plus size={24} />
                                 </div>
                                 <p className="text-sm text-neutral-300 font-medium">Upload Bill</p>
                                 <p className="text-xs text-neutral-500 mt-1">Triggers Auto-Fill</p>
                             </label>
                         </div>
                     )}
                 </div>
            </div>

            {/* Policy Upload */}
            <div className="space-y-3">
                 <div className="flex items-center justify-between">
                     <h3 className="text-sm font-bold text-white flex items-center gap-2">
                         <FileBadge className="text-purple-400" size={18}/> Insurance Policy
                     </h3>
                     {policyFile && <span className="text-[10px] text-purple-400 font-mono uppercase bg-purple-900/20 px-2 py-0.5 rounded border border-purple-500/20">Context</span>}
                 </div>
                 
                 <div 
                    className={`relative h-56 border-2 border-dashed rounded-3xl transition-all duration-300 flex flex-col items-center justify-center p-6 ${
                        dragActive === 'POLICY' ? 'border-purple-500 bg-purple-900/10' : 
                        policyFile ? 'border-purple-500/30 bg-black/40' : 'border-neutral-700 hover:border-neutral-500 bg-black/20'
                    }`}
                    onDragEnter={(e) => handleDrag(e, 'POLICY')}
                    onDragLeave={(e) => handleDrag(e, 'POLICY')}
                    onDragOver={(e) => handleDrag(e, 'POLICY')}
                    onDrop={(e) => handleDrop(e, 'POLICY')}
                 >
                     {policyFile ? (
                         <div className="text-center w-full">
                             <div className="w-12 h-12 bg-purple-900/30 rounded-xl flex items-center justify-center mx-auto mb-3 text-purple-400">
                                 <FileText size={24} />
                             </div>
                             <p className="text-sm font-medium text-white truncate max-w-[200px] mx-auto">{policyFile.name}</p>
                             <button onClick={() => removeFile('POLICY')} className="mt-4 text-xs text-red-400 hover:text-red-300 flex items-center justify-center gap-1 mx-auto">
                                 <X size={12} /> Remove
                             </button>
                         </div>
                     ) : (
                         <div className="text-center">
                             <input type="file" id="policy-upload" className="hidden" onChange={(e) => handleFileInput(e, 'POLICY')} accept=".pdf" />
                             <label htmlFor="policy-upload" className="cursor-pointer">
                                 <div className="w-12 h-12 bg-neutral-800 rounded-full flex items-center justify-center mx-auto mb-3 text-neutral-400 hover:bg-neutral-700 transition-colors">
                                     <Plus size={24} />
                                 </div>
                                 <p className="text-sm text-neutral-300 font-medium">Upload Policy</p>
                                 <p className="text-xs text-neutral-500 mt-1">Full 50-page PDF</p>
                             </label>
                         </div>
                     )}
                 </div>
            </div>
        </div>

        <div className="flex justify-end pt-8">
            <button
                onClick={onNext}
                disabled={!isReady}
                className={`px-10 py-4 rounded-xl font-bold text-lg tracking-wide transition-all shadow-lg ${
                    isReady
                    ? 'bg-teal-500 text-black hover:bg-teal-400 hover:shadow-[0_0_30px_rgba(20,184,166,0.3)]' 
                    : 'bg-neutral-900 text-neutral-600 cursor-not-allowed border border-neutral-800'
                }`}
            >
                Initialize Adjudication
            </button>
        </div>
    </div>
  );
};

export default Intake;
