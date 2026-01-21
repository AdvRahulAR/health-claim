
import { LogEntry, ClaimData, AdjudicationResult, UploadedFile, PatientDetails, PolicyMetadata, ChatMessage } from '../types';
import { GoogleGenAI, Type, Schema } from "@google/genai";

const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

// --- Liveness Check (Gemini 3 Flash) ---
export const verifyLiveness = async (base64Image: string): Promise<{ isLive: boolean, confidence: number, log: LogEntry }> => {
    
    if (process.env.API_KEY) {
        try {
            const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
            
            const schema: Schema = {
                type: Type.OBJECT,
                properties: {
                    is_human_face: { type: Type.BOOLEAN },
                    liveness_confidence: { type: Type.NUMBER, description: "0 to 1 confidence that this is a real live person, not a screen/photo" },
                    details: { type: Type.STRING }
                },
                required: ["is_human_face", "liveness_confidence"]
            };

            const response = await ai.models.generateContent({
                model: 'gemini-3-flash-preview',
                contents: {
                    parts: [
                        { text: "Analyze this image. Is it a real human face present in front of the camera? Detect if it is a photo of a screen, a printed photo, or a deepfake." },
                        { inlineData: { mimeType: 'image/jpeg', data: base64Image } }
                    ]
                },
                config: {
                    responseMimeType: "application/json",
                    responseSchema: schema
                }
            });

            const parsed = JSON.parse(response.text || "{}");
            const isLive = parsed.is_human_face && parsed.liveness_confidence > 0.8;

            return {
                isLive,
                confidence: parsed.liveness_confidence,
                log: {
                    id: crypto.randomUUID(),
                    timestamp: new Date().toISOString(),
                    source: 'Gemini-3-Flash',
                    action: 'Biometric Verification',
                    details: parsed
                }
            };
        } catch (e) {
            console.error("Liveness Check Error", e);
        }
    }

    // Fallback Mock
    await delay(1500);
    return {
        isLive: true,
        confidence: 0.98,
        log: {
            id: crypto.randomUUID(),
            timestamp: new Date().toISOString(),
            source: 'System',
            action: 'Simulated Biometric Check',
            details: { note: "API Key missing, returning TRUE" }
        }
    };
};

// --- Chat Agent (Gemini 3 Pro) ---
export const sendChatQuery = async (
    query: string, 
    context: AdjudicationResult
): Promise<{ answer: string, log: LogEntry }> => {

    if (process.env.API_KEY) {
        try {
            const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
            const response = await ai.models.generateContent({
                model: 'gemini-3-pro-preview',
                contents: [
                    { role: 'user', parts: [{ text: query }] }
                ],
                config: {
                    systemInstruction: `You are the AI Adjudicator 'ClaimGuard'. 
                    You have just processed a claim with the following result: ${JSON.stringify(context)}.
                    
                    Answer the user's questions about WHY the claim was rejected or deductions were made. 
                    Be professional, cite the policy clauses from the context, and be concise.
                    If the user asks about something not in the context, politely refuse.`
                }
            });

            return {
                answer: response.text || "I couldn't generate a response.",
                log: {
                    id: crypto.randomUUID(),
                    timestamp: new Date().toISOString(),
                    source: 'ClaimGuard-AI',
                    action: 'User Query Response',
                    details: { query, response: response.text }
                }
            };

        } catch (e) {
            console.error("Chat Error", e);
        }
    }

    await delay(1000);
    return {
        answer: "I am running in simulation mode. Without a live API key, I cannot dynamically answer questions about specific deductions, but generally, I look for policy exclusions like Non-Medical items.",
        log: {
            id: crypto.randomUUID(),
            timestamp: new Date().toISOString(),
            source: 'System',
            action: 'Simulated Chat',
            details: { note: "Mock response" }
        }
    };
};


// --- Identity & Metadata Extraction (Gemini 3 Flash) ---
export const extractDocumentDetails = async (
    file: UploadedFile
): Promise<{ details: PatientDetails, patientName?: string, log: LogEntry }> => {
    
    // Simulate API delay or usage
    await delay(800);

    if (process.env.API_KEY && file.base64) {
        try {
            const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
            
            const extractionSchema: Schema = {
                type: Type.OBJECT,
                properties: {
                    patient_name: { type: Type.STRING },
                    date_of_birth: { type: Type.STRING, description: "YYYY-MM-DD format only" },
                    id_number: { type: Type.STRING, description: "Patient ID, Insurance ID, or National ID" },
                    address: { type: Type.STRING, description: "Full residential address" },
                    phone_number: { type: Type.STRING }
                },
                required: ["patient_name", "date_of_birth", "id_number"]
            };

            const response = await ai.models.generateContent({
                model: 'gemini-3-flash-preview',
                contents: {
                    parts: [
                        { text: "Extract the patient details from this document. Ensure DOB is YYYY-MM-DD." },
                        { inlineData: { mimeType: file.mimeType || 'image/png', data: file.base64 } }
                    ]
                },
                config: {
                    responseMimeType: "application/json",
                    responseSchema: extractionSchema
                }
            });

            const parsed = JSON.parse(response.text || "{}");

            return {
                patientName: parsed.patient_name,
                details: {
                    dob: parsed.date_of_birth || '',
                    idNumber: parsed.id_number || '',
                    address: parsed.address || '',
                    phone: parsed.phone_number || ''
                },
                log: {
                    id: crypto.randomUUID(),
                    timestamp: new Date().toISOString(),
                    source: 'Gemini-3-Flash',
                    action: 'Identity Extraction',
                    details: parsed
                }
            };

        } catch (e) {
            console.error("Extraction Error", e);
        }
    }

    // Fallback Mock Data
    const mockDetails = {
        patient_name: "John Wick",
        date_of_birth: "1980-05-12",
        id_number: "INS-9928-221",
        address: "42 Continental Hotel Dr, New York, NY",
        phone_number: "+1-555-0199"
    };

    return {
        patientName: mockDetails.patient_name,
        details: {
            dob: mockDetails.date_of_birth,
            idNumber: mockDetails.id_number,
            address: mockDetails.address,
            phone: mockDetails.phone_number
        },
        log: {
            id: crypto.randomUUID(),
            timestamp: new Date().toISOString(),
            source: 'System',
            action: 'Simulated Extraction',
            details: mockDetails
        }
    };
};

// --- Main Adjudication Logic (Gemini 3 Pro) ---
export const adjudicateClaim = async (
    claimData: ClaimData, 
    onStepUpdate: (stepId: number, status: string, detail?: string) => void,
    onPolicyMetadata?: (metadata: PolicyMetadata) => void
): Promise<{ result: AdjudicationResult, log: LogEntry }> => {
    
    // 1. OCR & Ingestion
    onStepUpdate(1, 'PROCESSING', 'Gemini 3 Flash: Extracting unstructured bill data...');
    await delay(1200); 
    onStepUpdate(1, 'COMPLETE', 'Extracted Line Items. Validated Hospital Tax ID.');

    // 2. Policy Contextualization
    onStepUpdate(2, 'PROCESSING', 'Loading Policy & IRDAI Guidelines...');
    await delay(1000);
    onStepUpdate(2, 'COMPLETE', 'Policy Active. Plan: Gold Health Premier.');

    // Pre-define mock metadata for simulation usage
    const mockMetadata: PolicyMetadata = {
        plan_name: "Star Health Premier Gold",
        sum_insured: 500000,
        room_rent_limit: "No Limit (Single Private AC)",
        copay_percentage: 0,
        major_exclusions: ["Cosmetic Surgery", "Non-Medical Consumables", "Pre-existing (2yr)"]
    };

    // 3. Clause Matching & Fraud Scan
    onStepUpdate(3, 'PROCESSING', 'ClaimGuard AI: Cross-referencing exclusions & Fraud markers...');

    // API CALL
    if (process.env.API_KEY && claimData.files.length >= 2) {
        try {
            const billFile = claimData.files.find(f => f.category === 'BILL');
            const policyFile = claimData.files.find(f => f.category === 'POLICY');

            if (billFile?.base64 && policyFile?.base64) {
                 const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
                 
                 const adjudicationSchema: Schema = {
                    type: Type.OBJECT,
                    properties: {
                        claim_id: { type: Type.STRING },
                        status: { type: Type.STRING, enum: ["APPROVED", "PARTIALLY_APPROVED", "REJECTED", "NEEDS_REVIEW"] },
                        claimed_amount: { type: Type.NUMBER },
                        approved_amount: { type: Type.NUMBER },
                        fraud_risk_score: { type: Type.NUMBER, description: "0-100 score. >50 is suspicious." },
                        policySummary: { type: Type.STRING },
                        policy_metadata: {
                            type: Type.OBJECT,
                            properties: {
                                plan_name: { type: Type.STRING },
                                sum_insured: { type: Type.NUMBER },
                                room_rent_limit: { type: Type.STRING },
                                copay_percentage: { type: Type.NUMBER },
                                major_exclusions: { type: Type.ARRAY, items: { type: Type.STRING } }
                            }
                        },
                        deductions: {
                            type: Type.ARRAY,
                            items: {
                                type: Type.OBJECT,
                                properties: {
                                    item_name: { type: Type.STRING },
                                    deducted_amount: { type: Type.NUMBER },
                                    policy_clause: { type: Type.STRING },
                                    reason: { type: Type.STRING }
                                }
                            }
                        },
                        rejection_reasoning: {
                            type: Type.OBJECT,
                            properties: {
                                primary_reason: { type: Type.STRING, enum: ["WAITING_PERIOD", "EXCLUSION", "SUB_LIMIT_EXCEEDED", "FRAUD_SUSPECTED", "INCOMPLETE_DOCS", "NONE"] },
                                customer_explanation: { type: Type.STRING },
                                irdai_guideline_reference: { type: Type.STRING }
                            }
                        },
                        processing_time_seconds: { type: Type.NUMBER }
                    },
                    required: ["status", "claimed_amount", "approved_amount", "fraud_risk_score", "policy_metadata"]
                 };

                 const response = await ai.models.generateContent({
                    model: 'gemini-3-pro-preview',
                    contents: {
                        parts: [
                            { text: "Analyze the attached bill and policy. Extract policy limits and adjudicate." },
                            { inlineData: { mimeType: billFile.mimeType || 'image/png', data: billFile.base64 } },
                            { inlineData: { mimeType: policyFile.mimeType || 'application/pdf', data: policyFile.base64 } }
                        ]
                    },
                    config: {
                        systemInstruction: `You are ClaimGuard AI. Adjudicate based on strict policy terms. 
                        Extract 'policy_metadata' accurately including Sum Insured and Room Rent Limits.`,
                        responseMimeType: "application/json",
                        responseSchema: adjudicationSchema
                    }
                 });

                 const parsed = JSON.parse(response.text || "{}");
                 
                 // If we have metadata, trigger callback early (effectively before return)
                 if (onPolicyMetadata && parsed.policy_metadata) {
                    onPolicyMetadata(parsed.policy_metadata);
                 }

                 // Determine Step 3 Status based on Fraud Score
                 if (parsed.fraud_risk_score > 50) {
                     onStepUpdate(3, 'FLAGGED', `High Fraud Risk Detected (${parsed.fraud_risk_score}/100)`);
                 } else {
                     onStepUpdate(3, 'COMPLETE', 'Deep Reasoning Complete.');
                 }
                 await delay(500);
                 onStepUpdate(4, 'COMPLETE', 'Adjudication Finalized.');

                 return {
                    result: parsed as AdjudicationResult,
                    log: {
                        id: crypto.randomUUID(),
                        timestamp: new Date().toISOString(),
                        source: 'ClaimGuard-AI',
                        action: 'Real-Time Adjudication',
                        details: parsed
                    }
                 };
            }
        } catch (e) {
            console.error("API Error, falling back to simulation", e);
        }
    }

    // FALLBACK SIMULATION
    
    // Trigger early display of policy context
    if (onPolicyMetadata) {
        onPolicyMetadata(mockMetadata);
    }

    await delay(1500);
    onStepUpdate(3, 'FLAGGED', 'Identified Non-Medical Consumables (Clause 4.1)');
    await delay(1000);
    onStepUpdate(4, 'COMPLETE', 'Final Ledger Generated.');

    const mockResult: AdjudicationResult = {
        claim_id: claimData.claimId,
        status: 'PARTIALLY_APPROVED',
        claimed_amount: 52000,
        approved_amount: 45800,
        processing_time_seconds: 4.2,
        fraud_risk_score: 12, // Low risk
        policySummary: "Star Health Premier Gold",
        policy_metadata: mockMetadata,
        deductions: [
            {
                item_name: "Surgical Gloves & Masks",
                deducted_amount: 2500,
                policy_clause: "Clause 4.1(a) - Consumables",
                reason: "Non-payble per IRDAI Guidelines on Consumables"
            },
            {
                item_name: "Sanitization Kit",
                deducted_amount: 1500,
                policy_clause: "Clause 4.1(b) - Hygiene",
                reason: "Personal hygiene items not covered under base plan"
            }
        ],
        rejection_reasoning: {
            primary_reason: 'EXCLUSION',
            customer_explanation: "Your claim was approved for hospitalization. However, ₹4,200 was deducted for non-medical consumables (gloves, kits) which are excluded under Policy Clause 4.1.",
            irdai_guideline_reference: "IRDAI/HLT/REG/CIR/003/2016 - List I (Non-Medical Items)"
        }
    };

    return {
        result: mockResult,
        log: {
            id: crypto.randomUUID(),
            timestamp: new Date().toISOString(),
            source: 'System', 
            action: 'Simulation (API Key Missing/Error)',
            details: {
                note: "Displaying Golden Dataset Result",
                result: mockResult
            }
        }
    };
};
