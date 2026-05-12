import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { Layout } from './components/Layout';
import { Overview } from './pages/Overview';
import { Dashboard } from './pages/Dashboard';
import { LiveDetection } from './pages/LiveDetection';
import { HealthPage } from './pages/HealthPage';
import { Alerts } from './pages/Alerts';

function App() {
  return (
    <Router>
      <Layout>
        <Routes>
          <Route path="/" element={<Overview />} />
          <Route path="/cameras" element={<Dashboard />} />
          <Route path="/detection" element={<LiveDetection />} />
          <Route path="/analytics" element={<Dashboard />} />
          <Route path="/model-metrics" element={<Dashboard />} />
          <Route path="/health" element={<HealthPage />} />
          <Route path="/alerts" element={<Alerts />} />
        </Routes>
      </Layout>
    </Router>
  );
}

export default App;
