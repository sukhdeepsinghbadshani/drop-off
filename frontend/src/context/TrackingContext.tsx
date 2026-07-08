import React, { createContext, useContext, useEffect, useRef, useState } from 'react';
import axios from 'axios';

// Interfaces
interface LogEntry {
  stepName: string;
  fieldName?: string;
  timeSpentSeconds: number;
  errorTriggered: boolean;
  type: 'FIELD_FOCUS' | 'STEP_TRANSITION' | 'ABANDONMENT' | 'COMPLETION';
  timestamp: string;
}

interface TrackingContextType {
  applicantId: string | null;
  setApplicantId: (id: string) => void;
  trackFieldFocus: (stepName: string, fieldName: string, timeSpentSeconds: number, errorTriggered: boolean) => void;
  trackValidationError: (fieldName: string) => void;
  trackBacktrack: () => void;
  trackStepTransition: (stepName: string) => void;
  trackCompletion: (stepName: string) => void;
  currentStepName: string;
  setCurrentStepName: (name: string) => void;
}

const TrackingContext = createContext<TrackingContextType | undefined>(undefined);

const API_BASE_URL = 'http://localhost:5000/api';

export const TrackingProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [applicantId, setApplicantId] = useState<string | null>(null);
  const [currentStepName, setCurrentStepName] = useState<string>('Basic Profile');
  const logsQueue = useRef<LogEntry[]>([]);
  const lastActiveRef = useRef<number>(Date.now());
  const applicantIdRef = useRef<string | null>(null);
  const currentStepRef = useRef<string>('Basic Profile');

  // Micro-friction tracking refs (avoiding re-renders for every keystroke/event)
  const sessionStartTimeRef = useRef<number>(Date.now());
  const errorCountsRef = useRef<Record<string, number>>({});
  const backtrackCountRef = useRef<number>(0);
  const lastActiveFieldRef = useRef<string>('');

  // Keep refs in sync for the unload handler
  useEffect(() => {
    applicantIdRef.current = applicantId;
  }, [applicantId]);

  useEffect(() => {
    currentStepRef.current = currentStepName;
  }, [currentStepName]);

  const flushLogs = async () => {
    if (logsQueue.current.length === 0 || !applicantIdRef.current) return;

    const logsToSend = [...logsQueue.current];
    logsQueue.current = []; // Clear queue

    try {
      await axios.post(`${API_BASE_URL}/analytics/log`, {
        applicantId: applicantIdRef.current,
        logs: logsToSend
      });
    } catch (error) {
      console.error('Failed to flush logs', error);
      // Put them back if failed
      logsQueue.current = [...logsToSend, ...logsQueue.current];
    }
  };

  // Debounced log flushing
  useEffect(() => {
    const interval = setInterval(flushLogs, 5000); // Flush every 5s
    return () => clearInterval(interval);
  }, []);

  const trackFieldFocus = (stepName: string, fieldName: string, timeSpentSeconds: number, errorTriggered: boolean) => {
    logsQueue.current.push({
      stepName,
      fieldName,
      timeSpentSeconds,
      errorTriggered,
      type: 'FIELD_FOCUS',
      timestamp: new Date().toISOString()
    });
    lastActiveRef.current = Date.now();
    lastActiveFieldRef.current = fieldName;
  };

  const trackValidationError = (fieldName: string) => {
    errorCountsRef.current[fieldName] = (errorCountsRef.current[fieldName] || 0) + 1;
  };

  const trackBacktrack = () => {
    backtrackCountRef.current += 1;
  };

  const trackStepTransition = (stepName: string) => {
    logsQueue.current.push({
      stepName,
      timeSpentSeconds: 0,
      errorTriggered: false,
      type: 'STEP_TRANSITION',
      timestamp: new Date().toISOString()
    });
    setCurrentStepName(stepName);
    lastActiveRef.current = Date.now();
  };

  const trackCompletion = (stepName: string) => {
    logsQueue.current.push({
      stepName,
      timeSpentSeconds: 0,
      errorTriggered: false,
      type: 'COMPLETION',
      timestamp: new Date().toISOString()
    });
    flushLogs(); // Flush immediately
  };

  // Handle Abandonment
  useEffect(() => {
    const handleUnload = () => {
      if (!applicantIdRef.current) return;

      // Add abandonment log
      logsQueue.current.push({
        stepName: currentStepRef.current,
        timeSpentSeconds: 0,
        errorTriggered: false,
        type: 'ABANDONMENT',
        timestamp: new Date().toISOString()
      });

      const totalTimeSpent = Math.round((Date.now() - sessionStartTimeRef.current) / 1000);

      // Use fetch keepalive for reliable delivery on unload (handles CORS better than sendBeacon)
      const payload = JSON.stringify({
        applicantId: applicantIdRef.current,
        logs: logsQueue.current,
        sessionMetrics: {
          totalTimeSpent,
          errorCounts: errorCountsRef.current,
          backtrackCount: backtrackCountRef.current,
          lastActiveField: lastActiveFieldRef.current
        }
      });

      fetch(`${API_BASE_URL}/analytics/log`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: payload,
        keepalive: true
      });
    };

    window.addEventListener('beforeunload', handleUnload);
    window.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'hidden') {
        // Just flush logs when hidden, don't necessarily mark as abandoned unless it's a long time
        flushLogs();
      }
    });

    return () => {
      window.removeEventListener('beforeunload', handleUnload);
    };
  }, []);

  return (
    <TrackingContext.Provider value={{
      applicantId,
      setApplicantId,
      trackFieldFocus,
      trackValidationError,
      trackBacktrack,
      trackStepTransition,
      trackCompletion,
      currentStepName,
      setCurrentStepName
    }}>
      {children}
    </TrackingContext.Provider>
  );
};

export const useTracking = () => {
  const context = useContext(TrackingContext);
  if (context === undefined) {
    throw new Error('useTracking must be used within a TrackingProvider');
  }
  return context;
};
