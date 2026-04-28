import { useState, useEffect } from 'react';
import Header from '../components/Header';
import Filters from '../components/Filters';
import MonthlyLineChart from '../components/charts/MonthlyLineChart';
import FundPieChart from '../components/charts/FundPieChart';
import { dashboardAPI } from '../services/api';
import { useT } from '../i18n';

const PerformanceAnalytics = () => {
  const t = useT();
  const [filters, setFilters] = useState({});
  const [loading, setLoading] = useState(true);
  const [monthlyData, setMonthlyData] = useState([]);
  const [fundData, setFundData] = useState([]);

  useEffect(() => {
    loadData();
    const interval = setInterval(loadData, 30000);
    return () => clearInterval(interval);
  }, [filters]);

  const loadData = async () => {
    setLoading(true);
    try {
      const [monthlyRes, fundRes] = await Promise.all([
        dashboardAPI.getMonthlyTrend(filters),
        dashboardAPI.getFundUtilization(filters),
      ]);

      setMonthlyData(monthlyRes.data);
      setFundData(fundRes.data);
    } catch (error) {
      console.error('Error loading analytics data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleFilterChange = (newFilters) => {
    setFilters(newFilters);
  };

  const getTotalFundUtilized = () => {
    return fundData.reduce((sum, item) => sum + item.value, 0);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Header title={t('analytics')} />

      <div className="p-8">
        <Filters onFilterChange={handleFilterChange} />

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <p className="text-sm font-medium text-gray-600">{t('totalFundUtilization')}</p>
            <h3 className="text-3xl font-bold text-gray-900 mt-2">
              ₹{getTotalFundUtilized().toLocaleString('en-IN')} Cr
            </h3>
          </div>

          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <p className="text-sm font-medium text-gray-600">{t('activeSchemes')}</p>
            <h3 className="text-3xl font-bold text-gray-900 mt-2">{fundData.length}</h3>
          </div>

          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <p className="text-sm font-medium text-gray-600">{t('dataPoints')}</p>
            <h3 className="text-3xl font-bold text-gray-900 mt-2">{monthlyData.length} months</h3>
          </div>
        </div>

        <div className="mb-6">
          <MonthlyLineChart data={monthlyData} loading={loading} />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <FundPieChart data={fundData} loading={loading} />

          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <h3 className="text-lg font-semibold text-gray-800 mb-4">Fund Distribution Details</h3>
            <div className="space-y-3">
              {fundData.map((item, index) => (
                <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div className="flex items-center gap-3">
                    <div
                      className="w-4 h-4 rounded-full"
                      style={{
                        backgroundColor: ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899'][
                          index % 6
                        ],
                      }}
                    ></div>
                    <span className="font-medium text-gray-900">{item.name}</span>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold text-gray-900">₹{item.value.toLocaleString('en-IN')} Cr</p>
                    <p className="text-xs text-gray-600">
                      {((item.value / getTotalFundUtilized()) * 100).toFixed(1)}%
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PerformanceAnalytics;
