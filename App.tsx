
import React, { useState } from 'react';
import { AnimatePresence } from 'framer-motion';
import Landing from './views/Landing';
import StepLayout from './components/StepLayout';
import Intake from './views/Intake';
import Liveness from './views/Liveness';
import Adjudication from './views/Adjudication';
import Decision from './views/Decision';
import DevConsole from './components/DevConsole';
import { AppStep, ClaimData, LogEntry, AdjudicationResult } from './types';

function App() {
  const [currentStep, setCurrentStep] = useState<AppStep>(AppStep.LANDING);
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [isConsoleOpen, setIsConsoleOpen] = useState(false);

  // App State
  const [claimData, setClaimData] = useState<ClaimData>({
    patientName: '',
    claimId: crypto.randomUUID(),
    files: [],
    details: {
        dob: '',
        idNumber: '',
        address: '',
        phone: ''
    }
  });
  const [adjudicationResult, setAdjudicationResult] = useState<AdjudicationResult | undefined>(undefined);

  const addLog = (log: LogEntry) => {
    setLogs(prev => [...prev, log]);
  };

  const nextStep = () => {
    setCurrentStep(prev => prev + 1);
  };

  const handleRestart = () => {
    setClaimData({
        patientName: '',
        claimId: crypto.randomUUID(),
        files: [],
        details: {
            dob: '',
            idNumber: '',
            address: '',
            phone: ''
        }
    });
    setAdjudicationResult(undefined);
    setLogs([]);
    setCurrentStep(AppStep.INTAKE);
  };

  const renderStep = () => {
    switch (currentStep) {
      case AppStep.INTAKE:
        return (
            <StepLayout 
                title="Claim Intake" 
                subtitle="Upload the Hospital Bill and Insurance Policy." 
                currentStep={currentStep}
            >
                <Intake 
                    claimData={claimData} 
                    setClaimData={setClaimData} 
                    addLog={addLog} 
                    onNext={nextStep} 
                />
            </StepLayout>
        );
      case AppStep.LIVENESS:
        return (
            <StepLayout
                title="Biometric Check"
                subtitle="Verifying claimant identity against ID documents."
                currentStep={currentStep}
            >
                <Liveness onNext={nextStep} />
            </StepLayout>
        );
      case AppStep.ADJUDICATION:
        return (
            <StepLayout 
                title="Deep Adjudication" 
                subtitle="Gemini 3 Pro is analyzing exclusions and limits." 
                currentStep={currentStep}
            >
                <Adjudication 
                    claimData={claimData}
                    addLog={addLog} 
                    onNext={nextStep}
                    setAdjudicationResult={setAdjudicationResult}
                />
            </StepLayout>
        );
      case AppStep.DECISION:
        return (
            <StepLayout 
                title="Final Decision" 
                subtitle="Payable amount calculation and reasoning." 
                currentStep={currentStep}
            >
                <Decision 
                    claimData={claimData} 
                    result={adjudicationResult}
                    onRestart={handleRestart}
                />
            </StepLayout>
        );
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-black pb-20 font-sans text-slate-200">
      <AnimatePresence mode="wait">
        {currentStep === AppStep.LANDING ? (
            <Landing key="landing" onStart={() => setCurrentStep(AppStep.INTAKE)} />
        ) : (
            <React.Fragment key="app-flow">
                {renderStep()}
                <DevConsole logs={logs} isOpen={isConsoleOpen} setIsOpen={setIsConsoleOpen} />
            </React.Fragment>
        )}
      </AnimatePresence>
    </div>
  );
}

export default App;
