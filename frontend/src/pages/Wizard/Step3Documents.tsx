import React, { useState, useRef } from 'react';
import { UploadCloud, File as FileIcon, ArrowRight, ArrowLeft } from 'lucide-react';
import { useTracking } from '../../context/TrackingContext';

interface Props {
  data: any;
  updateData: (data: any) => void;
  nextStep: () => void;
  prevStep: () => void;
}

export default function Step3Documents({ data, updateData, nextStep, prevStep }: Props) {
  const { trackFieldFocus } = useTracking();
  const [identityProof, setIdentityProof] = useState<string | null>(data.identityProof || null);
  const [bankStatement, setBankStatement] = useState<string | null>(data.bankStatement || null);

  const handleNext = () => {
    updateData({ identityProof, bankStatement });
    nextStep();
  };

  return (
    <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
      <h2 className="text-2xl font-bold text-slate-800 mb-6">Document Upload</h2>
      <p className="text-slate-500 mb-8">Please provide your identity proof and recent bank statements.</p>
      
      <div className="space-y-6">
        <MockDropzone 
          label="Identity Proof (Passport, Driving License)" 
          fieldName="identityProof"
          value={identityProof} 
          onChange={setIdentityProof} 
          trackFieldFocus={trackFieldFocus}
        />
        <MockDropzone 
          label="Bank Statements (Last 3 Months)" 
          fieldName="bankStatement"
          value={bankStatement} 
          onChange={setBankStatement} 
          trackFieldFocus={trackFieldFocus}
        />
      </div>

      <div className="mt-8 flex justify-between">
        <button
          onClick={prevStep}
          className="inline-flex items-center px-4 py-2 text-slate-600 bg-slate-100 rounded-lg hover:bg-slate-200 transition-colors"
        >
          <ArrowLeft className="mr-2 w-4 h-4" />
          Back
        </button>
        <button
          onClick={handleNext}
          disabled={!identityProof || !bankStatement}
          className="group relative inline-flex items-center justify-center px-6 py-3 font-semibold text-white bg-blue-600 rounded-lg shadow-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
        >
          Continue
          <ArrowRight className="ml-2 w-4 h-4 group-hover:translate-x-1 transition-transform" />
        </button>
      </div>
    </div>
  );
}

function MockDropzone({ label, fieldName, value, onChange, trackFieldFocus }: any) {
  const [isDragging, setIsDragging] = useState(false);
  const focusStartTime = useRef<number>(0);

  const handleInteractionStart = () => {
    if (focusStartTime.current === 0) {
      focusStartTime.current = Date.now();
    }
  };

  const handleInteractionEnd = () => {
    if (focusStartTime.current > 0) {
      const timeSpent = (Date.now() - focusStartTime.current) / 1000;
      trackFieldFocus("Document Upload", fieldName, timeSpent, false);
      focusStartTime.current = 0; // reset
    }
  };

  const simulateUpload = () => {
    handleInteractionStart();
    setTimeout(() => {
      onChange('mock-file-uploaded.pdf');
      handleInteractionEnd();
    }, 1500); // simulate some time spent uploading
  };

  return (
    <div>
      <label className="block text-sm font-medium text-slate-700 mb-2">{label}</label>
      <div 
        onMouseEnter={handleInteractionStart}
        onMouseLeave={handleInteractionEnd}
        onDragOver={(e) => { e.preventDefault(); setIsDragging(true); handleInteractionStart(); }}
        onDragLeave={() => { setIsDragging(false); handleInteractionEnd(); }}
        onDrop={(e) => { e.preventDefault(); setIsDragging(false); simulateUpload(); }}
        onClick={simulateUpload}
        className={`border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-colors ${
          isDragging ? 'border-blue-500 bg-blue-50' : 'border-slate-300 hover:bg-slate-50'
        } ${value ? 'bg-green-50 border-green-300' : ''}`}
      >
        {value ? (
          <div className="flex flex-col items-center text-green-600">
            <FileIcon className="w-10 h-10 mb-2" />
            <span className="font-medium">File Uploaded Successfully</span>
            <span className="text-sm opacity-75">{value}</span>
          </div>
        ) : (
          <div className="flex flex-col items-center text-slate-500">
            <UploadCloud className={`w-10 h-10 mb-2 ${isDragging ? 'text-blue-500' : 'text-slate-400'}`} />
            <span className="font-medium">Click or drag and drop to upload</span>
            <span className="text-sm">PDF, PNG, or JPG up to 10MB</span>
          </div>
        )}
      </div>
    </div>
  );
}
