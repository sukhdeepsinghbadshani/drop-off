import React, { useState } from 'react';
import { TrackedInput } from '../../components/TrackedInput';
import { ArrowRight, ArrowLeft } from 'lucide-react';

interface Props {
  data: any;
  updateData: (data: any) => void;
  nextStep: () => void;
  prevStep: () => void;
}

export default function Step2Income({ data, updateData, nextStep, prevStep }: Props) {
  const [localData, setLocalData] = useState({
    company: data.company || '',
    monthlySalary: data.monthlySalary || '',
    loanAmount: data.loanAmount || ''
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setLocalData({ ...localData, [e.target.name]: e.target.value });
  };

  const handleNext = () => {
    updateData(localData);
    nextStep();
  };

  return (
    <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
      <h2 className="text-2xl font-bold text-slate-800 mb-6">Income & Employment</h2>
      <p className="text-slate-500 mb-8">Tell us about your work to help us find the best rates for you.</p>
      
      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Company Name</label>
          <TrackedInput
            stepName="Income & Employment"
            name="company"
            placeholder="Acme Corp"
            value={localData.company}
            onChange={handleChange}
            validate={(val) => val.length > 1}
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Monthly Salary (USD)</label>
          <div className="relative">
            <span className="absolute left-4 top-2.5 text-slate-400">$</span>
            <TrackedInput
              stepName="Income & Employment"
              name="monthlySalary"
              type="number"
              placeholder="5000"
              value={localData.monthlySalary}
              onChange={handleChange}
              className="pl-8 w-full px-4 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              validate={(val) => Number(val) > 0}
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Requested Loan Amount (USD)</label>
          <div className="relative">
            <span className="absolute left-4 top-2.5 text-slate-400">$</span>
            <TrackedInput
              stepName="Income & Employment"
              name="loanAmount"
              type="number"
              placeholder="15000"
              value={localData.loanAmount}
              onChange={handleChange}
              className="pl-8 w-full px-4 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              validate={(val) => Number(val) > 0}
            />
          </div>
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
          onClick={handleNext}
          disabled={!localData.company || !localData.monthlySalary || !localData.loanAmount}
          className="group relative inline-flex items-center justify-center px-6 py-3 font-semibold text-white bg-blue-600 rounded-lg shadow-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
        >
          Continue
          <ArrowRight className="ml-2 w-4 h-4 group-hover:translate-x-1 transition-transform" />
        </button>
      </div>
    </div>
  );
}
