import { useState, useEffect } from 'react';
import Header from '../components/Header';
import Filters from '../components/Filters';
import { FileText, Download, Calendar, Filter as FilterIcon } from 'lucide-react';
import { reportAPI } from '../services/api';
import { useT } from '../i18n';

const Reports = () => {
  const t = useT();
  const [selectedReport, setSelectedReport] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [format, setFormat] = useState('pdf');
  const [language, setLanguage] = useState('en');
  const [filters, setFilters] = useState({});
  const [recent, setRecent] = useState([]);

  useEffect(() => {
    fetchRecent();
  }, []);

  const fetchRecent = async () => {
    try {
      const res = await reportAPI.recent();
      setRecent(res.data);
    } catch (err) {
      console.error('could not load recent reports', err);
    }
  };

  const reportTypes = [
    {
      id: 'monthly',
      title: 'Monthly Performance Report',
      description: 'Comprehensive monthly analysis of all schemes',
      icon: Calendar,
    },
    {
      id: 'district',
      title: 'District-wise Report',
      description: 'Detailed breakdown by district',
      icon: FilterIcon,
    },
    {
      id: 'scheme',
      title: 'Scheme-wise Analysis',
      description: 'Individual scheme performance metrics',
      icon: FileText,
    },
    {
      id: 'fund',
      title: 'Fund Utilization Report',
      description: 'Financial allocation and utilization details',
      icon: Download,
    },
  ];

  const handleGenerateReport = async () => {
    try {
      const body = {
        reportType: selectedReport,
        startDate,
        endDate,
        format,
        lang: language,
        ...filters,
      };
      const res = await reportAPI.generate(body);
      // download file
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const link = document.createElement('a');
      const disposition = res.headers['content-disposition'];
      let filename = 'report';
      if (disposition) {
        const match = disposition.match(/filename="(.+)"/);
        if (match) filename = match[1];
      }
      link.href = url;
      link.setAttribute('download', filename);
      document.body.appendChild(link);
      link.click();
      link.remove();
      await fetchRecent();
    } catch (err) {
      console.error('error generating report', err);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Header title="Reports" />

      <div className="p-8">
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mb-6">
          <h3 className="text-xl font-semibold text-gray-800 mb-2">Generate Reports</h3>
          <p className="text-sm text-gray-600">
            Select a report type and generate comprehensive analytics documents
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
          {reportTypes.map((report) => {
            const Icon = report.icon;
            return (
              <div
                key={report.id}
                onClick={() => setSelectedReport(report.id)}
                className={`bg-white rounded-lg shadow-sm border-2 p-6 cursor-pointer transition-all ${
                  selectedReport === report.id
                    ? 'border-blue-600 bg-blue-50'
                    : 'border-gray-200 hover:border-blue-300'
                }`}
              >
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                    <Icon className="w-6 h-6 text-blue-600" />
                  </div>
                  <div className="flex-1">
                    <h4 className="font-semibold text-gray-900 mb-1">{report.title}</h4>
                    <p className="text-sm text-gray-600">{report.description}</p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {selectedReport && (
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <h3 className="text-lg font-semibold text-gray-800 mb-4">{t('reportConfiguration')}</h3>

            <Filters onFilterChange={setFilters} />

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">{t('startDate')}</label>
                <input
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">{t('endDate')}</label>
                <input
                  type="date"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">{t('format')}</label>
                <select
                  value={format}
                  onChange={(e) => setFormat(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="pdf">PDF</option>
                  <option value="excel">Excel</option>
                  <option value="csv">CSV</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">{t('language')}</label>
                <select
                  value={language}
                  onChange={(e) => setLanguage(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="en">English</option>
                  <option value="hi">Hindi</option>
                </select>
              </div>
            </div>

            <button
              onClick={handleGenerateReport}
              className="w-full md:w-auto px-6 py-3 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 transition-colors flex items-center justify-center gap-2"
            >
              <Download className="w-5 h-5" />
              {t('generateReportButton')}
            </button>
          </div>
        )}

        <div className="mt-6 bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">{t('recentReports')}</h3>
          <div className="space-y-3">
            {recent.map((r) => (
              <div
                key={r.id}
                className="flex items-center justify-between p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
              >
                <div className="flex items-center gap-3">
                  <FileText className="w-5 h-5 text-gray-600" />
                  <div>
                    <p className="font-medium text-gray-900">{r.type} report</p>
                    <p className="text-sm text-gray-600">
                      Generated on {new Date(r.generatedAt).toLocaleString()}
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => {
                    // re-download by regenerating with same params
                    setSelectedReport(r.type);
                    setStartDate(r.params.startDate || '');
                    setEndDate(r.params.endDate || '');
                    setFormat(r.params.format || 'csv');
                    setLanguage(r.params.lang || 'en');
                    setFilters({
                      state: r.params.state || '',
                      district: r.params.district || '',
                      scheme: r.params.scheme || '',
                    });
                    handleGenerateReport();
                  }}
                  className="px-4 py-2 text-sm text-blue-600 hover:bg-blue-50 rounded transition-colors flex items-center gap-2"
                >
                  <Download className="w-4 h-4" />
                  Download
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Reports;
