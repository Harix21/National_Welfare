import { useState, useEffect } from 'react';
import { Users, DollarSign, TrendingUp, Percent } from 'lucide-react';
import Header from '../components/Header';
import KPICard from '../components/KPICard';
import Filters from '../components/Filters';
import SchemeTable from '../components/SchemeTable';
import DistrictBarChart from '../components/charts/DistrictBarChart';
import MonthlyLineChart from '../components/charts/MonthlyLineChart';
import FundPieChart from '../components/charts/FundPieChart';
import { dashboardAPI } from '../services/api';
import { useT } from '../i18n';

const Dashboard = () => {
  const [filters, setFilters] = useState({});
  const [loading, setLoading] = useState(true);
  const [summary, setSummary] = useState({
    totalBeneficiaries: 0,
    totalFundsAllocated: 0,
    totalFundsUtilized: 0,
    avgCompletionRate: 0,
  });
  const [districtData, setDistrictData] = useState([]);
  const [monthlyData, setMonthlyData] = useState([]);
  const [fundData, setFundData] = useState([]);
  const [metricsData, setMetricsData] = useState([]);

  useEffect(() => {
    loadDashboardData();
  }, [filters]);

  const loadDashboardData = async () => {
    setLoading(true);
    try {
      const [summaryRes, districtRes, monthlyRes, fundRes, metricsRes] = await Promise.all([
        dashboardAPI.getSummary(filters),
        dashboardAPI.getDistrictPerformance(filters),
        dashboardAPI.getMonthlyTrend(filters),
        dashboardAPI.getFundUtilization(filters),
        dashboardAPI.getMetrics(filters),
      ]);

      setSummary(summaryRes.data);
      setDistrictData(districtRes.data);
      setMonthlyData(monthlyRes.data);
      setFundData(fundRes.data);
      setMetricsData(metricsRes.data);
    } catch (error) {
      console.error('Error loading dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleFilterChange = (newFilters) => {
    setFilters(newFilters);
  };

  const t = useT();
  return (
    <div className="min-h-screen bg-gray-50">
      <Header title={t('dashboard')} />

      <div className="p-8">
        <Filters onFilterChange={handleFilterChange} />

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <KPICard
            title={t('totalBeneficiaries') || 'Total Beneficiaries'}
            value={summary.totalBeneficiaries}
            icon={Users}
            change={5.2}
            trend="up"
          />
          <KPICard
            title={t('fundsAllocated') || 'Funds Allocated'}
            value={summary.totalFundsAllocated}
            icon={DollarSign}
            change={3.8}
            trend="up"
            suffix="Cr"
          />
          <KPICard
            title={t('fundsUtilized') || 'Funds Utilized'}
            value={summary.totalFundsUtilized}
            icon={TrendingUp}
            change={7.1}
            trend="up"
            suffix="Cr"
          />
          <KPICard
            title={t('avgCompletionRate') || 'Avg Completion Rate'}
            value={summary.avgCompletionRate}
            icon={Percent}
            change={2.3}
            trend="up"
            suffix="%"
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          <DistrictBarChart data={districtData} loading={loading} />
          <MonthlyLineChart data={monthlyData} loading={loading} />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
          <div className="lg:col-span-2">
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <h3 className="text-lg font-semibold text-gray-800 mb-4">{t('schemePerformanceMetrics') || 'Scheme Performance Metrics'}</h3>
              <SchemeTable data={metricsData} loading={loading} />
            </div>
          </div>
          <FundPieChart data={fundData} loading={loading} />
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
