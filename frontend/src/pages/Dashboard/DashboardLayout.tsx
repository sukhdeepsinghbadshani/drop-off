import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { LayoutDashboard, Users, AlertTriangle, Send, Activity, ChevronRight, RefreshCw } from 'lucide-react';

const API_BASE_URL = 'http://localhost:5000/api';

export default function DashboardLayout() {
  const [analytics, setAnalytics] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  const fetchAnalytics = async () => {
    try {
      const response = await axios.get(`${API_BASE_URL}/dashboard/analytics`);
      setAnalytics(response.data);
    } catch (error) {
      console.error('Failed to fetch analytics', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAnalytics();
    const interval = setInterval(fetchAnalytics, 15000); // refresh every 15s
    return () => clearInterval(interval);
  }, []);

  const triggerRecovery = async (applicantId: string) => {
    try {
      const response = await axios.post(`${API_BASE_URL}/dashboard/recover/${applicantId}`);
      alert(`Recovery nudge sent! Magic Link: ${response.data.magicLink}`);
      fetchAnalytics(); // Refresh queue
    } catch (error) {
      alert('Failed to send recovery nudge');
    }
  };

  if (loading) return <div className="min-h-screen bg-slate-900 flex items-center justify-center text-white">Loading...</div>;

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 p-8 font-sans">
      <div className="max-w-7xl mx-auto">
        <header className="flex items-center justify-between mb-8">
          <div className="flex items-center">
            <Activity className="w-8 h-8 text-blue-500 mr-3" />
            <h1 className="text-3xl font-bold text-white tracking-tight">DropOff-Pulse</h1>
            <span className="ml-4 px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-500/10 text-blue-400 border border-blue-500/20">
              Live Command Center
            </span>
          </div>
          <button onClick={fetchAnalytics} className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white transition-colors">
            <RefreshCw className="w-5 h-5" />
          </button>
        </header>

        {/* Top Overview Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-slate-800/50 backdrop-blur-sm border border-slate-700/50 rounded-2xl p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-slate-400 font-medium">Total Started</h3>
              <Users className="w-5 h-5 text-blue-400" />
            </div>
            <p className="text-4xl font-bold text-white">{analytics?.overview?.totalStarted || 0}</p>
          </div>
          <div className="bg-slate-800/50 backdrop-blur-sm border border-slate-700/50 rounded-2xl p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-slate-400 font-medium">Abandoned</h3>
              <AlertTriangle className="w-5 h-5 text-red-400" />
            </div>
            <p className="text-4xl font-bold text-red-400">{analytics?.overview?.abandoned || 0}</p>
          </div>
          <div className="bg-slate-800/50 backdrop-blur-sm border border-slate-700/50 rounded-2xl p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-slate-400 font-medium">Completed</h3>
              <CheckCircleIcon className="w-5 h-5 text-green-400" />
            </div>
            <p className="text-4xl font-bold text-green-400">{analytics?.overview?.completed || 0}</p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column - Funnel & Friction */}
          <div className="lg:col-span-2 space-y-8">
            {/* Live Funnel */}
            <div className="bg-slate-800/50 backdrop-blur-sm border border-slate-700/50 rounded-2xl p-6">
              <h3 className="text-xl font-semibold mb-6 flex items-center">
                <LayoutDashboard className="w-5 h-5 mr-2 text-blue-400" />
                Live Conversion Funnel
              </h3>
              <div className="space-y-4">
                {analytics?.funnel?.map((step: any, index: number) => {
                  // Simplified mock calculation for width based on dropoffs
                  const totalStarted = Math.max(1, analytics.overview.totalStarted);
                  const remainingEstimate = Math.max(0, totalStarted - (analytics.overview.abandoned)); // rough estimate for visual
                  const dropoffPercentage = Math.round((step.dropoffs / totalStarted) * 100) || 0;
                  
                  return (
                    <div key={index} className="relative">
                      <div className="flex justify-between items-center mb-1 text-sm">
                        <span className="font-medium text-slate-300">{step.step}. {step.name}</span>
                        <span className="text-red-400 font-medium">{step.dropoffs} Drop-offs ({dropoffPercentage}%)</span>
                      </div>
                      <div className="w-full bg-slate-700/50 rounded-full h-4 overflow-hidden">
                        <div 
                          className={`h-4 rounded-full ${index === 0 ? 'bg-blue-500' : index === 1 ? 'bg-blue-600' : index === 2 ? 'bg-indigo-500' : 'bg-indigo-600'}`} 
                          style={{ width: `${100 - dropoffPercentage}%` }}
                        ></div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Friction Points */}
            <div className="bg-slate-800/50 backdrop-blur-sm border border-slate-700/50 rounded-2xl p-6">
              <h3 className="text-xl font-semibold mb-6 flex items-center">
                <AlertTriangle className="w-5 h-5 mr-2 text-yellow-400" />
                Friction Point Explorer
              </h3>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm text-slate-400">
                  <thead className="text-xs uppercase bg-slate-800 text-slate-300">
                    <tr>
                      <th className="px-4 py-3 rounded-l-lg">Step / Field</th>
                      <th className="px-4 py-3 text-right">Avg Time Spent</th>
                      <th className="px-4 py-3 text-right rounded-r-lg">Error Count</th>
                    </tr>
                  </thead>
                  <tbody>
                    {analytics?.frictionPoints?.length > 0 ? (
                      analytics.frictionPoints.map((fp: any, i: number) => (
                        <tr key={i} className="border-b border-slate-700/50 last:border-0 hover:bg-slate-800/30 transition-colors">
                          <td className="px-4 py-4 font-medium text-slate-200">
                            {fp.stepName} <ChevronRight className="inline w-3 h-3 text-slate-500 mx-1"/> {fp.fieldName}
                            {fp.avgTimeSpent > 60 && <span className="ml-2 inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-red-500/10 text-red-400">High Friction</span>}
                          </td>
                          <td className="px-4 py-4 text-right">{fp.avgTimeSpent}s</td>
                          <td className="px-4 py-4 text-right">{fp.errorCount}</td>
                        </tr>
                      ))
                    ) : (
                      <tr><td colSpan={3} className="text-center py-8 text-slate-500">No friction data yet.</td></tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Deep Abandonment Insights */}
            <div className="bg-slate-800/50 backdrop-blur-sm border border-slate-700/50 rounded-2xl p-6">
              <h3 className="text-xl font-semibold mb-6 flex items-center">
                <Activity className="w-5 h-5 mr-2 text-red-400" />
                Deep Abandonment Insights
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                <div className="bg-slate-700/30 rounded-xl p-4 border border-slate-600/30">
                  <p className="text-sm text-slate-400">Avg Time Before Abandonment</p>
                  <p className="text-2xl font-bold text-slate-200">{analytics?.abandonmentInsights?.avgTimeBeforeAbandonment || 0}s</p>
                </div>
                <div className="bg-slate-700/30 rounded-xl p-4 border border-slate-600/30">
                  <p className="text-sm text-slate-400">Avg Backtracks Before Abandonment</p>
                  <p className="text-2xl font-bold text-slate-200">{analytics?.abandonmentInsights?.avgBacktracksBeforeAbandonment || 0}</p>
                </div>
              </div>
              <h4 className="text-sm font-semibold text-slate-300 mb-3 uppercase tracking-wider">Top Fields Causing Drop-off (By Errors)</h4>
              <div className="space-y-2">
                {analytics?.abandonmentInsights?.topErrorFields?.length > 0 ? (
                  analytics.abandonmentInsights.topErrorFields.map((err: any, i: number) => (
                    <div key={i} className="flex justify-between items-center bg-slate-700/20 p-3 rounded-lg border border-slate-600/20">
                      <span className="font-medium text-slate-300">{err.field}</span>
                      <span className="text-red-400 font-bold">{err.count} errors</span>
                    </div>
                  ))
                ) : (
                  <p className="text-slate-500 text-sm">No error data available yet.</p>
                )}
              </div>
            </div>
          </div>

          {/* Right Column - Intervention Queue */}
          <div className="bg-slate-800/50 backdrop-blur-sm border border-slate-700/50 rounded-2xl p-6 h-full">
            <h3 className="text-xl font-semibold mb-6 flex items-center text-red-400">
              <Send className="w-5 h-5 mr-2" />
              Intervention Needed
            </h3>
            <p className="text-sm text-slate-400 mb-6">Users who abandoned the application recently.</p>
            
            <div className="space-y-4">
              {analytics?.interventionQueue?.length > 0 ? (
                analytics.interventionQueue.map((user: any, i: number) => (
                  <div key={i} className="bg-slate-700/30 rounded-xl p-4 border border-slate-600/30 hover:border-slate-500/50 transition-colors">
                    <div className="flex justify-between items-start mb-3">
                      <div>
                        <h4 className="font-semibold text-slate-200">{user.name || 'Anonymous User'}</h4>
                        <p className="text-xs text-slate-400">{user.email || 'No email'} • {user.phone || 'No phone'}</p>
                      </div>
                      <span className="text-xs bg-slate-800 px-2 py-1 rounded text-slate-300">
                        Step {user.currentStep}
                      </span>
                    </div>
                    <div className="text-xs text-slate-500 mb-4">
                      Last active: {new Date(user.lastActiveAt).toLocaleTimeString()}
                    </div>
                    <button
                      onClick={() => triggerRecovery(user._id)}
                      className="w-full flex items-center justify-center px-4 py-2 bg-blue-600/10 hover:bg-blue-600/20 text-blue-400 border border-blue-500/20 rounded-lg text-sm font-medium transition-colors"
                    >
                      <Send className="w-4 h-4 mr-2" />
                      Trigger Recovery Nudge
                    </button>
                  </div>
                ))
              ) : (
                <div className="text-center py-12 text-slate-500 bg-slate-800/30 rounded-xl border border-dashed border-slate-700">
                  <div className="w-12 h-12 bg-slate-800 rounded-full flex items-center justify-center mx-auto mb-3">
                    <CheckCircleIcon className="w-6 h-6 text-green-500/50" />
                  </div>
                  <p>Queue is empty.</p>
                  <p className="text-xs">No recent abandonments detected.</p>
                </div>
              )}
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}

function CheckCircleIcon(props: any) {
  return (
    <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path>
      <polyline points="22 4 12 14.01 9 11.01"></polyline>
    </svg>
  );
}
