import React, { useState } from 'react';
import { ArrowLeft, CheckCircle, CheckSquare } from 'lucide-react';
import { useTracking } from '../../context/TrackingContext';
import axios from 'axios';

interface Props {
  data: any;
  prevStep: () => void;
  applicantId: string | null;
}

export default function Step4Review({ data, prevStep, applicantId }: Props) {
  const { trackCompletion } = useTracking();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [termsAccepted, setTermsAccepted] = useState(false);

  const handleSubmit = async () => {
    setIsSubmitting(true);
    // Track completion first
    trackCompletion("Review & Submit");
    
    // Simulate final API call
    setTimeout(() => {
      setIsSubmitting(false);
      setIsSuccess(true);
    }, 1500);
  };

  if (isSuccess) {
    return (
      <div className="text-center py-12 animate-in zoom-in duration-500">
        <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
          <CheckCircle className="w-10 h-10 text-green-600" />
        </div>
        <h2 className="text-3xl font-bold text-slate-800 mb-4">Application Submitted!</h2>
        <p className="text-slate-500 mb-8 max-w-md mx-auto">
          Thank you, {data.name}. Your loan application has been successfully received. Our team will review your documents and get back to you within 24 hours.
        </p>
        <button 
          onClick={() => window.location.href = '/dashboard'}
          className="text-blue-600 font-medium hover:underline"
        >
          Go to Manager Dashboard
        </button>
      </div>
    );
  }

  return (
    <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
      <h2 className="text-2xl font-bold text-slate-800 mb-6">Review & Submit</h2>
      <p className="text-slate-500 mb-8">Please review your information before final submission.</p>
      
      <div className="space-y-6">
        <div className="bg-slate-50 p-4 rounded-xl border border-slate-200">
          <h3 className="font-semibold text-slate-800 mb-3 border-b border-slate-200 pb-2">Personal Details</h3>
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <span className="block text-slate-500">Name</span>
              <span className="font-medium text-slate-900">{data.name || 'N/A'}</span>
            </div>
            <div>
              <span className="block text-slate-500">Email</span>
              <span className="font-medium text-slate-900">{data.email || 'N/A'}</span>
            </div>
            <div>
              <span className="block text-slate-500">Phone</span>
              <span className="font-medium text-slate-900">{data.phone || 'N/A'}</span>
            </div>
            <div>
              <span className="block text-slate-500">PAN Card</span>
              <span className="font-medium text-slate-900">{data.panCardNumber || 'N/A'}</span>
            </div>
          </div>
        </div>

        <div className="bg-slate-50 p-4 rounded-xl border border-slate-200">
          <h3 className="font-semibold text-slate-800 mb-3 border-b border-slate-200 pb-2">Financials</h3>
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <span className="block text-slate-500">Company</span>
              <span className="font-medium text-slate-900">{data.company || 'N/A'}</span>
            </div>
            <div>
              <span className="block text-slate-500">Monthly Salary</span>
              <span className="font-medium text-slate-900">${data.monthlySalary || '0'}</span>
            </div>
            <div className="col-span-2">
              <span className="block text-slate-500">Requested Loan</span>
              <span className="font-medium text-blue-600 text-lg">${data.loanAmount || '0'}</span>
            </div>
          </div>
        </div>

        <div className="flex items-start mt-6">
          <div className="flex items-center h-5">
            <input
              id="terms"
              type="checkbox"
              checked={termsAccepted}
              onChange={(e) => setTermsAccepted(e.target.checked)}
              className="w-4 h-4 border border-gray-300 rounded bg-gray-50 focus:ring-3 focus:ring-blue-300"
              required
            />
          </div>
          <label htmlFor="terms" className="ml-2 text-sm font-medium text-gray-900">
            I agree with the <a href="#" className="text-blue-600 hover:underline">terms and conditions</a> and confirm that all provided information is accurate.
          </label>
        </div>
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
          onClick={handleSubmit}
          disabled={!termsAccepted || isSubmitting}
          className="group relative inline-flex items-center justify-center px-8 py-3 font-semibold text-white bg-green-600 rounded-lg shadow-md hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
        >
          {isSubmitting ? 'Submitting...' : 'Submit Application'}
        </button>
      </div>
    </div>
  );
}
