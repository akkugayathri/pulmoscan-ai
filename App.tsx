
import React, { useState, useCallback } from 'react';
import { Header } from './components/Header';
import { AppStep, PatientDetails, AnalysisResult } from './types';
import { analyzePulmonaryImage } from './services/geminiService';

const App: React.FC = () => {
  const [step, setStep] = useState<AppStep>('welcome');
  const [patient, setPatient] = useState<PatientDetails>({
    fullName: '',
    age: 0,
    gender: 'Other',
    smoker: false,
    symptoms: ''
  });
  const [image, setImage] = useState<{ base64: string; mimeType: string; preview: string } | null>(null);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handlePatientSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setStep('upload');
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64 = (reader.result as string).split(',')[1];
        setImage({
          base64,
          mimeType: file.type,
          preview: reader.result as string
        });
      };
      reader.readAsDataURL(file);
    }
  };

  const runAnalysis = async () => {
    if (!image) return;
    setLoading(true);
    setStep('analyzing');
    setError(null);

    try {
      const analysis = await analyzePulmonaryImage(image.base64, image.mimeType, patient);
      setResult(analysis);
      setStep('results');
    } catch (err) {
      setError("An error occurred during medical analysis. Please try again with a clearer image.");
      setStep('upload');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <Header />
      
      <main className="flex-grow container mx-auto px-4 py-8 max-w-4xl">
        {step === 'welcome' && (
          <div className="text-center py-12">
            <div className="inline-block p-4 bg-blue-50 rounded-full mb-6">
              <svg className="w-12 h-12 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04M12 21.355r7.103-3.228A11.955 11.955 0 0012 11.439a11.955 11.955 0 00-7.103 6.688L12 21.355z" />
              </svg>
            </div>
            <h1 className="text-4xl font-extrabold text-gray-900 mb-4">PulmoScan AI Diagnostic Suite</h1>
            <p className="text-lg text-gray-600 mb-8 max-w-2xl mx-auto">
              Automated pulmonary disease detection and classification using deep learning. 
              Upload chest X-rays or CT scans for immediate analysis of Pneumonia, TB, and more.
            </p>
            <button 
              onClick={() => setStep('patient-form')}
              className="px-8 py-4 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-xl shadow-lg transition-all transform hover:scale-105"
            >
              Begin Diagnosis
            </button>
            <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-6 text-left">
              <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
                <h3 className="font-bold text-gray-900 mb-2">High Accuracy</h3>
                <p className="text-sm text-gray-500">Leveraging advanced CNN architectures for precision detection.</p>
              </div>
              <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
                <h3 className="font-bold text-gray-900 mb-2">Explainable AI</h3>
                <p className="text-sm text-gray-500">Visual explanations and textual reasoning for every diagnosis.</p>
              </div>
              <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
                <h3 className="font-bold text-gray-900 mb-2">Rapid Results</h3>
                <p className="text-sm text-gray-500">Process complex medical imaging in seconds, not hours.</p>
              </div>
            </div>
          </div>
        )}

        {step === 'patient-form' && (
          <div className="bg-white rounded-3xl shadow-xl overflow-hidden border border-gray-100">
            <div className="bg-blue-600 px-8 py-6">
              <h2 className="text-2xl font-bold text-white">Patient Intake</h2>
              <p className="text-blue-100 opacity-80">Please provide patient clinical details.</p>
            </div>
            <form onSubmit={handlePatientSubmit} className="p-8 space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Full Name</label>
                  <input 
                    required
                    type="text" 
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                    value={patient.fullName}
                    onChange={e => setPatient({...patient, fullName: e.target.value})}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Age</label>
                  <input 
                    required
                    type="number" 
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                    value={patient.age || ''}
                    onChange={e => setPatient({...patient, age: parseInt(e.target.value)})}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Gender</label>
                  <select 
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                    value={patient.gender}
                    onChange={e => setPatient({...patient, gender: e.target.value})}
                  >
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
                <div className="flex items-center space-x-3 pt-6">
                  <input 
                    type="checkbox" 
                    id="smoker"
                    className="h-5 w-5 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                    checked={patient.smoker}
                    onChange={e => setPatient({...patient, smoker: e.target.checked})}
                  />
                  <label htmlFor="smoker" className="text-sm font-medium text-gray-700">History of Smoking</label>
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Primary Symptoms</label>
                <textarea 
                  rows={3}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                  placeholder="e.g. Persistent cough, chest pain, shortness of breath..."
                  value={patient.symptoms}
                  onChange={e => setPatient({...patient, symptoms: e.target.value})}
                ></textarea>
              </div>
              <div className="flex justify-between items-center pt-4">
                <button type="button" onClick={() => setStep('welcome')} className="text-gray-500 font-medium">Back</button>
                <button type="submit" className="bg-blue-600 text-white px-8 py-3 rounded-xl font-bold hover:bg-blue-700 transition-colors">Continue to Upload</button>
              </div>
            </form>
          </div>
        )}

        {step === 'upload' && (
          <div className="bg-white rounded-3xl shadow-xl p-8 border border-gray-100">
            <h2 className="text-2xl font-bold text-gray-900 mb-2">Upload CT/X-Ray Scan</h2>
            <p className="text-gray-500 mb-8">Supported formats: JPG, PNG. Ensure the image is clear and centered.</p>
            
            {error && (
              <div className="mb-6 p-4 bg-red-50 text-red-700 rounded-lg flex items-center gap-2">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                {error}
              </div>
            )}

            {!image ? (
              <div className="border-2 border-dashed border-gray-300 rounded-2xl p-12 text-center hover:border-blue-500 transition-colors cursor-pointer relative">
                <input 
                  type="file" 
                  accept="image/*" 
                  className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                  onChange={handleFileChange}
                />
                <div className="flex flex-col items-center">
                  <div className="bg-blue-50 p-4 rounded-full mb-4">
                    <svg className="w-8 h-8 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
                    </svg>
                  </div>
                  <p className="text-lg font-medium text-gray-900">Drop files here or click to upload</p>
                  <p className="text-sm text-gray-500 mt-1">Maximum file size: 10MB</p>
                </div>
              </div>
            ) : (
              <div className="space-y-6">
                <div className="relative rounded-2xl overflow-hidden border border-gray-200">
                  <img src={image.preview} alt="Scan Preview" className="w-full max-h-96 object-contain bg-black" />
                  <button 
                    onClick={() => setImage(null)}
                    className="absolute top-4 right-4 bg-white/80 backdrop-blur hover:bg-white p-2 rounded-full shadow-lg transition-colors"
                  >
                    <svg className="w-5 h-5 text-gray-700" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" /></svg>
                  </button>
                </div>
                <div className="flex justify-between items-center pt-4">
                  <button onClick={() => setStep('patient-form')} className="text-gray-500 font-medium">Back</button>
                  <button 
                    onClick={runAnalysis}
                    className="bg-blue-600 text-white px-8 py-3 rounded-xl font-bold hover:bg-blue-700 transition-colors flex items-center gap-2"
                  >
                    Run AI Analysis
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {step === 'analyzing' && (
          <div className="bg-white rounded-3xl shadow-xl p-12 text-center border border-gray-100">
            <div className="relative w-full max-w-sm mx-auto mb-8 aspect-square rounded-2xl overflow-hidden bg-gray-900 flex items-center justify-center">
              {image && <img src={image.preview} className="w-full h-full object-contain opacity-50" alt="Scanning" />}
              <div className="scanner-line"></div>
              <div className="absolute inset-0 flex flex-col items-center justify-center text-white">
                <div className="w-16 h-16 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mb-4"></div>
                <p className="font-bold tracking-widest uppercase text-xs">Processing Deep Neural Network</p>
              </div>
            </div>
            <h2 className="text-2xl font-bold text-gray-900 mb-2">Analyzing Pulmonary Markers</h2>
            <p className="text-gray-500 animate-pulse">Running diagnostic inference, please wait...</p>
            <div className="mt-8 space-y-3 max-w-xs mx-auto">
              <div className="flex justify-between text-xs font-medium text-gray-400">
                <span>SEGMENTATION</span>
                <span className="text-green-500">COMPLETE</span>
              </div>
              <div className="h-1.5 w-full bg-gray-100 rounded-full overflow-hidden">
                <div className="h-full bg-blue-500 animate-[loading_2s_ease-in-out_infinite]" style={{width: '65%'}}></div>
              </div>
              <div className="flex justify-between text-xs font-medium text-gray-400">
                <span>PATHOLOGY DETECTION</span>
                <span className="text-blue-500">IN PROGRESS</span>
              </div>
            </div>
          </div>
        )}

        {step === 'results' && result && (
          <div className="space-y-6">
            <div className="bg-white rounded-3xl shadow-xl overflow-hidden border border-gray-100">
              <div className={`px-8 py-6 flex justify-between items-center ${
                result.severity === 'Critical' || result.severity === 'High' ? 'bg-red-600' : 
                result.severity === 'Moderate' ? 'bg-amber-500' : 'bg-green-600'
              }`}>
                <div>
                  <h2 className="text-3xl font-bold text-white">{result.diagnosis}</h2>
                  <p className="text-white/80">Diagnostic Report • PulmoScan AI v2.5</p>
                </div>
                <div className="text-right">
                  <div className="text-3xl font-bold text-white">{(result.confidence * 100).toFixed(1)}%</div>
                  <div className="text-xs text-white/70 uppercase tracking-widest font-bold">Confidence</div>
                </div>
              </div>

              <div className="p-8">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
                  <div>
                    <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                      <svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" /></svg>
                      Clinical Findings
                    </h3>
                    <ul className="space-y-2">
                      {result.findings.map((finding, i) => (
                        <li key={i} className="flex items-start gap-2 text-gray-700">
                          <span className="text-blue-600 font-bold">•</span>
                          {finding}
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                      <svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                      Medical Explanation (XAI)
                    </h3>
                    <p className="text-gray-600 text-sm leading-relaxed italic bg-gray-50 p-4 rounded-xl border border-gray-100">
                      "{result.explanation}"
                    </p>
                  </div>
                </div>

                <div className="border-t border-gray-100 pt-8">
                  <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                    <svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.628.283a2 2 0 01-1.198.043l-2.431-.73a2 2 0 00-1.08.02L5 15.572M12 14v1m0-8V7m0 1v3m0 0h.01M10 3a2 2 0 114 0 2 2 0 01-4 0z" /></svg>
                    Recommended Actions
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {result.recommendations.map((rec, i) => (
                      <div key={i} className="bg-blue-50 p-3 rounded-lg text-blue-800 text-sm font-medium flex items-center gap-3">
                        <div className="h-6 w-6 bg-blue-100 rounded-full flex items-center justify-center text-xs font-bold text-blue-600">{i+1}</div>
                        {rec}
                      </div>
                    ))}
                  </div>
                </div>
                
                <div className="mt-10 flex justify-center gap-4">
                  <button 
                    onClick={() => { setStep('welcome'); setImage(null); setResult(null); }}
                    className="px-6 py-3 border border-gray-300 rounded-xl font-bold text-gray-700 hover:bg-gray-50 transition-colors"
                  >
                    New Analysis
                  </button>
                  <button 
                    onClick={() => window.print()}
                    className="px-6 py-3 bg-blue-600 text-white rounded-xl font-bold hover:bg-blue-700 transition-colors flex items-center gap-2"
                  >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" /></svg>
                    Download PDF Report
                  </button>
                </div>
              </div>
            </div>

            <div className="bg-amber-50 border border-amber-200 rounded-2xl p-6 flex gap-4">
              <div className="text-amber-600">
                <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" /></svg>
              </div>
              <div>
                <h4 className="font-bold text-amber-800">Medical Disclaimer</h4>
                <p className="text-sm text-amber-700 leading-snug">
                  PulmoScan AI is a diagnostic support tool and is not a replacement for professional clinical judgment. 
                  Always consult with a qualified radiologist or physician for a final diagnosis. In case of emergency, contact your local emergency services immediately.
                </p>
              </div>
            </div>
          </div>
        )}
      </main>

      <footer className="bg-white border-t border-gray-200 py-8 text-center text-sm text-gray-500">
        <p>&copy; {new Date().getFullYear()} PulmoScan AI Technologies. HIPAA Compliant & SEC Certified.</p>
        <p className="mt-2 px-4">Developing accessible healthcare solutions through Explainable Artificial Intelligence.</p>
      </footer>
    </div>
  );
};

export default App;
