import { useState, useEffect } from 'react';
import Header from '../components/Header';
import Filters from '../components/Filters';
import SchemeTable from '../components/SchemeTable';
import { dashboardAPI } from '../services/api';
import { useT } from '../i18n';

const SchemesOverview = () => {
  const [filters, setFilters] = useState({});
  const [loading, setLoading] = useState(true);
  const [metricsData, setMetricsData] = useState([]);
  const [search, setSearch] = useState('');

  useEffect(() => {
    loadData();
    const interval = setInterval(loadData, 30000);
    return () => clearInterval(interval);
  }, [filters]);

  const loadData = async () => {
    setLoading(true);
    try {
      const response = await dashboardAPI.getMetrics(filters);
      setMetricsData(response.data);
    } catch (error) {
      console.error('Error loading schemes data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleFilterChange = (newFilters) => {
    setFilters(newFilters);
  };

  const filteredData = metricsData.filter((row) => {
    const term = search.toLowerCase();
    return (
      (row.schemeName || '').toLowerCase().includes(term) ||
      (row.districtName || '').toLowerCase().includes(term)
    );
  });

  const t = useT();
  return (
    <div className="min-h-screen bg-gray-50">
      <Header title={t('schemes')} />

      <div className="p-8">
        <Filters onFilterChange={handleFilterChange} />

        <div className="mt-4 mb-6">
          <input
            type="text"
            placeholder={t('searchPlaceholder')}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full md:w-1/3 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="text-xl font-semibold text-gray-800">All Schemes</h3>
              <p className="text-sm text-gray-600 mt-1">
                Comprehensive view of all welfare schemes and their performance
              </p>
            </div>
            <div className="text-sm text-gray-600">
              Total: <span className="font-semibold text-gray-900">{filteredData.length}</span> schemes
            </div>
          </div>

          <SchemeTable data={filteredData} loading={loading} />
        </div>
      </div>
    </div>
  );
};

export default SchemesOverview;
