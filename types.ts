
export enum DiagnosisType {
  NORMAL = 'Normal',
  PNEUMONIA = 'Pneumonia',
  TUBERCULOSIS = 'Tuberculosis',
  COPD = 'COPD',
  LUNG_CANCER = 'Lung Cancer',
  OTHER = 'Other Abnormality'
}

export interface PatientDetails {
  fullName: string;
  age: number;
  gender: string;
  smoker: boolean;
  symptoms: string;
}

export interface AnalysisResult {
  diagnosis: DiagnosisType;
  confidence: number;
  findings: string[];
  explanation: string;
  recommendations: string[];
  severity: 'Low' | 'Moderate' | 'High' | 'Critical';
}

export type AppStep = 'welcome' | 'patient-form' | 'upload' | 'analyzing' | 'results';
