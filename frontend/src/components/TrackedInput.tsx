import { useState, useRef, useEffect } from 'react';
import { useTracking } from '../context/TrackingContext';

interface TrackedInputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  stepName: string;
  name: string;
  validate?: (value: string) => boolean;
}

export function TrackedInput({ stepName, name, validate, onBlur, ...props }: TrackedInputProps) {
  const { trackFieldFocus, trackValidationError } = useTracking();
  const [error, setError] = useState(false);
  const focusStartTime = useRef<number>(0);

  const handleFocus = () => {
    focusStartTime.current = Date.now();
  };

  const handleBlur = (e: React.FocusEvent<HTMLInputElement>) => {
    const timeSpent = (Date.now() - focusStartTime.current) / 1000;
    
    let hasError = false;
    if (validate) {
      hasError = !validate(e.target.value);
      setError(hasError);
      if (hasError) {
        trackValidationError(name);
      }
    }

    trackFieldFocus(stepName, name, timeSpent, hasError);

    if (onBlur) {
      onBlur(e);
    }
  };

  return (
    <div className="mb-4">
      <input
        name={name}
        onFocus={handleFocus}
        onBlur={handleBlur}
        className={`w-full px-4 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 transition-colors ${
          error ? 'border-red-500 focus:ring-red-500 bg-red-50' : 'border-gray-300'
        }`}
        {...props}
      />
      {error && <p className="text-red-500 text-sm mt-1">Invalid {name.replace(/([A-Z])/g, ' $1').toLowerCase()}</p>}
    </div>
  );
}
