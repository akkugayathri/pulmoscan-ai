
import { GoogleGenAI, Type } from "@google/genai";
import { DiagnosisType, AnalysisResult, PatientDetails } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export async function analyzePulmonaryImage(
  base64Image: string,
  mimeType: string,
  patient: PatientDetails
): Promise<AnalysisResult> {
  const model = 'gemini-3-flash-preview';

  const systemInstruction = `
    You are a world-class radiologist and pulmonologist at a top medical center.
    Your task is to analyze pulmonary CT scans or Chest X-rays for diseases including Pneumonia, Tuberculosis, COPD, and Lung Cancer.
    
    PATIENT CONTEXT:
    - Name: ${patient.fullName}
    - Age: ${patient.age}
    - Gender: ${patient.gender}
    - Smoking History: ${patient.smoker ? 'Yes' : 'No'}
    - Symptoms: ${patient.symptoms}

    RULES:
    1. Provide a specific medical diagnosis.
    2. Offer visual explanations (Explainable AI) by describing the exact lung regions where abnormalities are observed.
    3. Categorize findings into specific lung segments (e.g., Right Upper Lobe).
    4. Provide clear recommendations for follow-up (biopsy, specialist consultation, etc.).
    5. Be precise with confidence levels.
    
    Output MUST be in valid JSON format.
  `;

  const prompt = `Analyze this pulmonary image and provide a detailed diagnostic report in JSON format.`;

  const response = await ai.models.generateContent({
    model,
    contents: {
      parts: [
        { inlineData: { data: base64Image, mimeType } },
        { text: prompt }
      ]
    },
    config: {
      systemInstruction,
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          diagnosis: { 
            type: Type.STRING, 
            description: "The primary diagnosis: Normal, Pneumonia, Tuberculosis, COPD, Lung Cancer, or Other Abnormality."
          },
          confidence: { type: Type.NUMBER, description: "Confidence score between 0 and 1" },
          findings: { 
            type: Type.ARRAY, 
            items: { type: Type.STRING },
            description: "Key visual observations in the lungs." 
          },
          explanation: { 
            type: Type.STRING, 
            description: "Detailed medical explanation of why this diagnosis was made (Explainable AI component)." 
          },
          recommendations: { 
            type: Type.ARRAY, 
            items: { type: Type.STRING },
            description: "Suggested next steps for the patient."
          },
          severity: { 
            type: Type.STRING, 
            description: "Severity level: Low, Moderate, High, or Critical."
          }
        },
        required: ["diagnosis", "confidence", "findings", "explanation", "recommendations", "severity"]
      }
    }
  });

  try {
    const data = JSON.parse(response.text || '{}');
    return data as AnalysisResult;
  } catch (error) {
    console.error("Failed to parse AI response:", error);
    throw new Error("Could not process analysis result");
  }
}
