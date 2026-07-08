import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { TrackingProvider } from './context/TrackingContext';
import WizardLayout from './pages/Wizard/WizardLayout';
import DashboardLayout from './pages/Dashboard/DashboardLayout';

function App() {
  return (
    <TrackingProvider>
      <Router>
        <Routes>
          <Route path="/" element={<Navigate to="/wizard" replace />} />
          <Route path="/wizard/*" element={<WizardLayout />} />
          <Route path="/dashboard" element={<DashboardLayout />} />
        </Routes>
      </Router>
    </TrackingProvider>
  );
}

export default App;
