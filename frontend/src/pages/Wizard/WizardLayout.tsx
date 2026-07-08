import { useState, useEffect } from 'react';
import { Routes, Route, useNavigate, useLocation, useSearchParams, Navigate } from 'react-router-dom';
import axios from 'axios';
import { useTracking } from '../../context/TrackingContext';
import Step1BasicProfile from './Step1BasicProfile';
import Step2Income from './Step2Income';
import Step3Documents from './Step3Documents';
import Step4Review from './Step4Review';

const API_BASE_URL = 'http://localhost:5000/api';

export default function WizardLayout() {
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const { applicantId, setApplicantId, trackStepTransition, trackBacktrack } = useTracking();
  const [wizardData, setWizardData] = useState<Record<string, any>>({});
  const [isInitializing, setIsInitializing] = useState(true);

  const currentStepNum = parseInt(location.pathname.replace('/wizard/step', '')) || 1;

  useEffect(() => {
    const resumeId = searchParams.get('resume');
    if (resumeId) {
      setApplicantId(resumeId);
      // Ideally fetch existing data from backend here
      setIsInitializing(false);
      navigate('/wizard/step1', { replace: true });
    } else {
      setIsInitializing(false);
    }
  }, [searchParams, setApplicantId, navigate]);

  useEffect(() => {
    // Determine step name for tracking
    const stepNames = ['Basic Profile', 'Income & Employment', 'Document Upload', 'Review & Submit'];
    const stepName = stepNames[currentStepNum - 1] || 'Unknown Step';
    trackStepTransition(stepName);
  }, [currentStepNum, trackStepTransition]);

  const updateData = (newData: Record<string, any>) => {
    setWizardData(prev => ({ ...prev, ...newData }));
  };

  const nextStep = async (step: number) => {
    try {
      const response = await axios.post(`${API_BASE_URL}/progress/draft`, {
        applicantId,
        step: step + 1,
        data: wizardData
      });
      if (!applicantId && response.data.applicantId) {
        setApplicantId(response.data.applicantId);
      }
      navigate(`/wizard/step${step + 1}`);
    } catch (error) {
      console.error('Failed to save draft:', error);
      // Navigate anyway for the mock
      navigate(`/wizard/step${step + 1}`);
    }
  };

  const prevStep = (step: number) => {
    trackBacktrack();
    navigate(`/wizard/step${step - 1}`);
  };

  if (isInitializing) return <div className="min-h-screen flex items-center justify-center bg-slate-50">Loading...</div>;

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 py-12 px-4 sm:px-6 lg:px-8 font-sans">
      <div className="max-w-2xl mx-auto">
        
        {/* Progress Bar */}
        <div className="mb-8">
          <div className="flex justify-between items-center mb-2">
            {[1, 2, 3, 4].map(step => (
              <div key={step} className="flex flex-col items-center flex-1">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center font-semibold text-sm transition-colors duration-300 ${
                  currentStepNum >= step ? 'bg-blue-600 text-white' : 'bg-slate-200 text-slate-500'
                }`}>
                  {step}
                </div>
                {step < 4 && (
                  <div className={`absolute top-4 w-full h-1 -z-10 ${
                     currentStepNum > step ? 'bg-blue-600' : 'bg-slate-200'
                  }`} style={{ left: '50%', transform: 'translateY(-50%)', width: 'calc(100% - 2rem)' }} />
                )}
              </div>
            ))}
          </div>
          <div className="flex justify-between text-xs font-medium text-slate-500 mt-2 px-2">
            <span>Profile</span>
            <span>Income</span>
            <span>Documents</span>
            <span>Review</span>
          </div>
        </div>

        {/* Card Content */}
        <div className="bg-white rounded-2xl shadow-xl border border-slate-100 overflow-hidden">
          <div className="p-8">
            <Routes>
              <Route path="/" element={<Navigate to="step1" replace />} />
              <Route path="step1" element={<Step1BasicProfile data={wizardData} updateData={updateData} nextStep={() => nextStep(1)} />} />
              <Route path="step2" element={<Step2Income data={wizardData} updateData={updateData} nextStep={() => nextStep(2)} prevStep={() => prevStep(2)} />} />
              <Route path="step3" element={<Step3Documents data={wizardData} updateData={updateData} nextStep={() => nextStep(3)} prevStep={() => prevStep(3)} />} />
              <Route path="step4" element={<Step4Review data={wizardData} prevStep={() => prevStep(4)} applicantId={applicantId} />} />
            </Routes>
          </div>
        </div>

      </div>
    </div>
  );
}
