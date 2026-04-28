import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Sidebar from './components/Sidebar';
import Dashboard from './pages/Dashboard';
import SchemesOverview from './pages/SchemesOverview';
import DistrictComparison from './pages/DistrictComparison';
import PerformanceAnalytics from './pages/PerformanceAnalytics';
import Reports from './pages/Reports';
import AdminPanel from './pages/AdminPanel';
import { LangProvider } from './i18n';

function App() {
  return (
    <LangProvider>
      <Router>
        <div className="flex">
          <Sidebar />
          <div className="flex-1 ml-64">
            <Routes>
              <Route path="/" element={<Dashboard />} />
              <Route path="/schemes" element={<SchemesOverview />} />
              <Route path="/districts" element={<DistrictComparison />} />
              <Route path="/analytics" element={<PerformanceAnalytics />} />
              <Route path="/reports" element={<Reports />} />
              <Route path="/admin" element={<AdminPanel />} />
            </Routes>
          </div>
        </div>
      </Router>
    </LangProvider>
  );
}

export default App;
