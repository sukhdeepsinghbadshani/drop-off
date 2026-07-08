import React, { useState } from 'react';
import { TrackedInput } from '../../components/TrackedInput';
import { ArrowRight } from 'lucide-react';

interface Props {
  data: any;
  updateData: (data: any) => void;
  nextStep: () => void;
}

export default function Step1BasicProfile({ data, updateData, nextStep }: Props) {
  const [localData, setLocalData] = useState({
    name: data.name || '',
    email: data.email || '',
    phone: data.phone || '',
    panCardNumber: data.panCardNumber || ''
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
      <h2 className="text-2xl font-bold text-slate-800 mb-6">Basic Profile</h2>
      <p className="text-slate-500 mb-8">Let's start with some basic information to get your application going.</p>
      
      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Full Name</label>
          <TrackedInput
            stepName="Basic Profile"
            name="name"
            placeholder="John Doe"
            value={localData.name}
            onChange={handleChange}
            validate={(val) => val.length > 2}
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Email Address</label>
          <TrackedInput
            stepName="Basic Profile"
            name="email"
            type="email"
            placeholder="john@example.com"
            value={localData.email}
            onChange={handleChange}
            validate={(val) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val)}
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Phone Number</label>
          <TrackedInput
            stepName="Basic Profile"
            name="phone"
            placeholder="+1 (555) 000-0000"
            value={localData.phone}
            onChange={handleChange}
            validate={(val) => val.length >= 10}
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">PAN Card Number</label>
          <TrackedInput
            stepName="Basic Profile"
            name="panCardNumber"
            placeholder="ABCDE1234F"
            value={localData.panCardNumber}
            onChange={handleChange}
            validate={(val) => val.length === 10}
            style={{ textTransform: 'uppercase' }}
          />
        </div>
      </div>

      <div className="mt-8 flex justify-end">
        <button
          onClick={handleNext}
          disabled={!localData.name || !localData.email || !localData.phone || !localData.panCardNumber}
          className="group relative inline-flex items-center justify-center px-6 py-3 font-semibold text-white bg-blue-600 rounded-lg shadow-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
        >
          Continue
          <ArrowRight className="ml-2 w-4 h-4 group-hover:translate-x-1 transition-transform" />
        </button>
      </div>
    </div>
  );
}
