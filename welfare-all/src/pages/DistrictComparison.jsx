import { useState, useEffect } from 'react';
import Header from '../components/Header';
import Filters from '../components/Filters';
import DistrictBarChart from '../components/charts/DistrictBarChart';
import { dashboardAPI } from '../services/api';
import { useT } from '../i18n';

const DistrictComparison = () => {
  const [filters, setFilters] = useState({});
  const [loading, setLoading] = useState(true);
  const [districtData, setDistrictData] = useState([]);
  const [search, setSearch] = useState('');

  useEffect(() => {
    loadData();
    // poll every 30 seconds for new data
    const interval = setInterval(loadData, 30000);
    return () => clearInterval(interval);
  }, [filters]);

  const loadData = async () => {
    setLoading(true);
    try {
      const response = await dashboardAPI.getDistrictPerformance(filters);
      setDistrictData(response.data);
    } catch (error) {
      console.error('Error loading district data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleFilterChange = (newFilters) => {
    setFilters(newFilters);
  };

  const getTopPerformer = () => {
    if (!districtData.length) return null;
    return districtData.reduce((top, current) =>
      current.completionRate > top.completionRate ? current : top
    );
  };

  const filteredData = districtData.filter(d =>
    d.district.toLowerCase().includes(search.toLowerCase())
  );
  const topPerformer = getTopPerformer();

  const t = useT();
  return (
    <div className="min-h-screen bg-gray-50">
      <Header title={t('districts')} />

      <div className="p-8">
        <Filters onFilterChange={handleFilterChange} />

        <div className="mt-4 mb-6">
          <input
            type="text"
            placeholder="Search districts..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full md:w-1/2 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        {topPerformer && (
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-6 mb-6">
            <h3 className="text-lg font-semibold text-blue-900 mb-2">Top Performing District</h3>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-2xl font-bold text-blue-900">{topPerformer.district}</p>
                <p className="text-sm text-blue-700 mt-1">
                  {topPerformer.beneficiaries.toLocaleString('en-IN')} beneficiaries served
                </p>
              </div>
              <div className="text-right">
                <p className="text-3xl font-bold text-blue-900">{topPerformer.completionRate.toFixed(1)}%</p>
                <p className="text-sm text-blue-700">Completion Rate</p>
              </div>
            </div>
          </div>
        )}

        <DistrictBarChart data={filteredData} loading={loading} />

        <div className="mt-6 bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">District Rankings</h3>
          <div className="space-y-3">
            {filteredData
              .sort((a, b) => b.completionRate - a.completionRate)
              .map((district, index) => (
                <div
                  key={index}
                  className="flex items-center justify-between p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
                >
                  <div className="flex items-center gap-4">
                    <div className="w-8 h-8 bg-blue-600 text-white rounded-full flex items-center justify-center font-bold text-sm">
                      {index + 1}
                    </div>
                    <div>
                      <p className="font-semibold text-gray-900">{district.district}</p>
                      <p className="text-sm text-gray-600">
                        {district.beneficiaries.toLocaleString('en-IN')} beneficiaries
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-lg font-bold text-gray-900">{district.completionRate.toFixed(1)}%</p>
                    <p className="text-xs text-gray-600">Completion</p>
                  </div>
                </div>
              ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default DistrictComparison;
