import { useState, useEffect } from 'react';
import Header from '../components/Header';
import { Plus, Edit, Trash2, X, Save } from 'lucide-react';
import { adminAPI } from '../services/api';

const AdminPanel = () => {
  const [activeTab, setActiveTab] = useState('schemes');
  const [schemes, setSchemes] = useState([]);
  const [metrics, setMetrics] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [modalMode, setModalMode] = useState('add');
  const [editingItem, setEditingItem] = useState(null);
  const [formData, setFormData] = useState({});

  useEffect(() => {
    loadData();
  }, [activeTab]);

  const loadData = async () => {
    setLoading(true);
    try {
      if (activeTab === 'schemes') {
        const response = await adminAPI.getSchemes();
        setSchemes(response.data);
      } else {
        const response = await adminAPI.getMetrics();
        setMetrics(response.data);
      }
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
    }
  };

  const openAddModal = () => {
    setModalMode('add');
    setFormData({});
    setEditingItem(null);
    setShowModal(true);
  };

  const openEditModal = (item) => {
    setModalMode('edit');
    setFormData(item);
    setEditingItem(item);
    setShowModal(true);
  };

  const handleDelete = async (id) => {
    if (!confirm('Are you sure you want to delete this item?')) return;

    try {
      if (activeTab === 'schemes') {
        await adminAPI.deleteScheme(id);
      } else {
        await adminAPI.deleteMetric(id);
      }
      loadData();
      alert('Item deleted successfully');
    } catch (error) {
      console.error('Error deleting item:', error);
      alert('Error deleting item');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      if (activeTab === 'schemes') {
        if (modalMode === 'add') {
          await adminAPI.addScheme(formData);
        } else {
          await adminAPI.updateScheme(editingItem.id, formData);
        }
      } else {
        if (modalMode === 'add') {
          await adminAPI.addMetric(formData);
        } else {
          await adminAPI.updateMetric(editingItem.id, formData);
        }
      }

      setShowModal(false);
      loadData();
      alert(`Item ${modalMode === 'add' ? 'added' : 'updated'} successfully`);
    } catch (error) {
      console.error('Error saving item:', error);
      alert('Error saving item');
    }
  };

  const schemeFormFields = [
    { name: 'name', label: 'Scheme Name', type: 'text', required: true },
    { name: 'description', label: 'Description', type: 'textarea', required: true },
    { name: 'category', label: 'Category', type: 'text', required: true },
  ];

  const metricFormFields = [
    { name: 'schemeName', label: 'Scheme Name', type: 'text', required: true },
    { name: 'state', label: 'State', type: 'text', required: true },
    { name: 'district', label: 'District', type: 'text', required: true },
    { name: 'beneficiaries', label: 'Beneficiaries', type: 'number', required: true },
    { name: 'fundsAllocated', label: 'Funds Allocated', type: 'number', required: true },
    { name: 'fundsUsed', label: 'Funds Used', type: 'number', required: true },
    { name: 'completionRate', label: 'Completion Rate (%)', type: 'number', required: true },
  ];

  const formFields = activeTab === 'schemes' ? schemeFormFields : metricFormFields;

  return (
    <div className="min-h-screen bg-gray-50">
      <Header title="Admin Panel" />

      <div className="p-8">
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 mb-6">
          <div className="border-b border-gray-200">
            <div className="flex">
              <button
                onClick={() => setActiveTab('schemes')}
                className={`px-6 py-4 font-semibold transition-colors ${
                  activeTab === 'schemes'
                    ? 'text-blue-600 border-b-2 border-blue-600'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                Manage Schemes
              </button>
              <button
                onClick={() => setActiveTab('metrics')}
                className={`px-6 py-4 font-semibold transition-colors ${
                  activeTab === 'metrics'
                    ? 'text-blue-600 border-b-2 border-blue-600'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                Manage Metrics
              </button>
            </div>
          </div>

          <div className="p-6">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h3 className="text-lg font-semibold text-gray-800">
                  {activeTab === 'schemes' ? 'Schemes' : 'Performance Metrics'}
                </h3>
                <p className="text-sm text-gray-600 mt-1">
                  {activeTab === 'schemes' ? 'Add, edit, or remove welfare schemes' : 'Manage performance data'}
                </p>
              </div>
              <button
                onClick={openAddModal}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center gap-2"
              >
                <Plus className="w-5 h-5" />
                Add {activeTab === 'schemes' ? 'Scheme' : 'Metric'}
              </button>
            </div>

            {loading ? (
              <div className="text-center py-12">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
                <p className="mt-4 text-gray-600">Loading data...</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50 border-b border-gray-200">
                    <tr>
                      {activeTab === 'schemes' ? (
                        <>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase">
                            Name
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase">
                            Description
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase">
                            Category
                          </th>
                        </>
                      ) : (
                        <>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase">
                            Scheme
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase">
                            District
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase">
                            Beneficiaries
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase">
                            Completion
                          </th>
                        </>
                      )}
                      <th className="px-6 py-3 text-right text-xs font-medium text-gray-700 uppercase">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {(activeTab === 'schemes' ? schemes : metrics).map((item, index) => (
                      <tr key={index} className="hover:bg-gray-50">
                        {activeTab === 'schemes' ? (
                          <>
                            <td className="px-6 py-4 text-sm font-medium text-gray-900">{item.name}</td>
                            <td className="px-6 py-4 text-sm text-gray-600">{item.description}</td>
                            <td className="px-6 py-4 text-sm text-gray-600">{item.category}</td>
                          </>
                        ) : (
                          <>
                            <td className="px-6 py-4 text-sm font-medium text-gray-900">{item.schemeName}</td>
                            <td className="px-6 py-4 text-sm text-gray-600">{item.district}</td>
                            <td className="px-6 py-4 text-sm text-gray-900">
                              {item.beneficiaries?.toLocaleString('en-IN')}
                            </td>
                            <td className="px-6 py-4 text-sm text-gray-900">{item.completionRate}%</td>
                          </>
                        )}
                        <td className="px-6 py-4 text-right text-sm">
                          <button
                            onClick={() => openEditModal(item)}
                            className="text-blue-600 hover:text-blue-800 mr-3"
                          >
                            <Edit className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleDelete(item.id)}
                            className="text-red-600 hover:text-red-800"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between p-6 border-b border-gray-200">
              <h3 className="text-xl font-semibold text-gray-900">
                {modalMode === 'add' ? 'Add' : 'Edit'} {activeTab === 'schemes' ? 'Scheme' : 'Metric'}
              </h3>
              <button
                onClick={() => setShowModal(false)}
                className="text-gray-400 hover:text-gray-600"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6">
              <div className="space-y-4">
                {formFields.map((field) => (
                  <div key={field.name}>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      {field.label}
                      {field.required && <span className="text-red-600">*</span>}
                    </label>
                    {field.type === 'textarea' ? (
                      <textarea
                        value={formData[field.name] || ''}
                        onChange={(e) => setFormData({ ...formData, [field.name]: e.target.value })}
                        required={field.required}
                        rows={3}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    ) : (
                      <input
                        type={field.type}
                        value={formData[field.name] || ''}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            [field.name]: field.type === 'number' ? Number(e.target.value) : e.target.value,
                          })
                        }
                        required={field.required}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    )}
                  </div>
                ))}
              </div>

              <div className="flex items-center justify-end gap-3 mt-6">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2 text-gray-700 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center gap-2"
                >
                  <Save className="w-4 h-4" />
                  {modalMode === 'add' ? 'Add' : 'Update'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminPanel;
