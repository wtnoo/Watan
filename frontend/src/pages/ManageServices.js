import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../contexts/AuthContext';
import { useLanguage } from '../contexts/LanguageContext';
import { FaEdit, FaTrash, FaPlus, FaTimes, FaCheck } from 'react-icons/fa';

const API_URL = process.env.REACT_APP_BACKEND_URL + '/api';

const ManageServices = () => {
  const { token } = useAuth();
  const { t } = useLanguage();
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingService, setEditingService] = useState(null);
  const [filterPlatform, setFilterPlatform] = useState('all');
  const [filterType, setFilterType] = useState('all');

  const [formData, setFormData] = useState({
    platform: 'tiktok',
    service_type: 'followers',
    name_en: '',
    name_ar: '',
    description_en: '',
    description_ar: '',
    price: '',
    min_quantity: '100',
    max_quantity: '100000',
    active: true
  });

  useEffect(() => {
    fetchServices();
  }, []);

  const fetchServices = async () => {
    try {
      const response = await axios.get(`${API_URL}/services`);
      setServices(response.data);
    } catch (error) {
      console.error('Failed to fetch services:', error);
    } finally {
      setLoading(false);
    }
  };

  const platforms = ['tiktok', 'instagram', 'youtube', 'facebook', 'twitter', 'snapchat'];
  const serviceTypes = [
    'followers', 'likes', 'video_views', 'live_views', 'live_clicks', 
    'comments', 'shares', 'saves', 'subscribers', 'retweets',
    'story_views', 'post_reach', 'profile_visits', 'custom_comments',
    'poll_votes', 'reactions'
  ];

  const handleOpenModal = (service = null) => {
    if (service) {
      setEditingService(service);
      setFormData({
        platform: service.platform,
        service_type: service.service_type,
        name_en: service.name_en,
        name_ar: service.name_ar,
        description_en: service.description_en,
        description_ar: service.description_ar,
        price: service.price.toString(),
        min_quantity: service.min_quantity.toString(),
        max_quantity: service.max_quantity.toString(),
        active: service.active
      });
    } else {
      setEditingService(null);
      setFormData({
        platform: 'tiktok',
        service_type: 'followers',
        name_en: '',
        name_ar: '',
        description_en: '',
        description_ar: '',
        price: '',
        min_quantity: '100',
        max_quantity: '100000',
        active: true
      });
    }
    setShowModal(true);
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setEditingService(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const data = {
        ...formData,
        price: parseFloat(formData.price),
        min_quantity: parseInt(formData.min_quantity),
        max_quantity: parseInt(formData.max_quantity)
      };

      if (editingService) {
        await axios.put(
          `${API_URL}/services/${editingService.id}`,
          data,
          { headers: { Authorization: `Bearer ${token}` } }
        );
        alert('Service updated successfully!');
      } else {
        await axios.post(
          `${API_URL}/services`,
          data,
          { headers: { Authorization: `Bearer ${token}` } }
        );
        alert('Service created successfully!');
      }
      
      handleCloseModal();
      fetchServices();
    } catch (error) {
      alert('Failed to save service: ' + (error.response?.data?.detail || 'Unknown error'));
    }
  };

  const handleDelete = async (serviceId) => {
    if (!window.confirm('Are you sure you want to delete this service?')) return;
    
    try {
      await axios.delete(
        `${API_URL}/services/${serviceId}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      alert('Service deleted successfully!');
      fetchServices();
    } catch (error) {
      alert('Failed to delete service');
    }
  };

  const filteredServices = services.filter(service => {
    if (filterPlatform !== 'all' && service.platform !== filterPlatform) return false;
    if (filterType !== 'all' && service.service_type !== filterType) return false;
    return true;
  });

  if (loading) {
    return <div className="flex justify-center items-center h-screen" data-testid="loading-manage-services">{t('loading')}</div>;
  }

  return (
    <div className="p-6" data-testid="manage-services-page">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold" data-testid="manage-services-title">{t('manageServices')}</h2>
        <button
          onClick={() => handleOpenModal()}
          className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700 flex items-center"
          data-testid="add-service-btn"
        >
          <FaPlus className="mr-2" /> {t('addNewService')}
        </button>
      </div>

      {/* Filters */}
      <div className="grid md:grid-cols-2 gap-4 mb-6 bg-white p-4 rounded shadow">
        <div>
          <label className="block text-sm font-semibold mb-2">{t('filterByPlatform')}:</label>
          <select
            value={filterPlatform}
            onChange={(e) => setFilterPlatform(e.target.value)}
            className="w-full px-4 py-2 border rounded"
            data-testid="filter-platform-select"
          >
            <option value="all">{t('allPlatforms')}</option>
            {platforms.map(p => (
              <option key={p} value={p}>{p.charAt(0).toUpperCase() + p.slice(1)}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-sm font-semibold mb-2">{t('filterByServiceType')}:</label>
          <select
            value={filterType}
            onChange={(e) => setFilterType(e.target.value)}
            className="w-full px-4 py-2 border rounded"
            data-testid="filter-type-select"
          >
            <option value="all">{t('allTypes')}</option>
            {serviceTypes.map(t => (
              <option key={t} value={t}>{t.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Services Table */}
      <div className="bg-white rounded shadow overflow-x-auto">
        <table className="w-full">
          <thead className="bg-gray-100">
            <tr>
              <th className="px-4 py-2 text-left">{t('platform')}</th>
              <th className="px-4 py-2 text-left">{t('serviceType')}</th>
              <th className="px-4 py-2 text-left">{t('nameEn')}</th>
              <th className="px-4 py-2 text-left">{t('nameAr')}</th>
              <th className="px-4 py-2 text-left">{t('pricePerK')}</th>
              <th className="px-4 py-2 text-left">{t('minOrder')}</th>
              <th className="px-4 py-2 text-left">{t('maxOrder')}</th>
              <th className="px-4 py-2 text-left">{t('status')}</th>
              <th className="px-4 py-2 text-left">{t('actions')}</th>
            </tr>
          </thead>
          <tbody>
            {filteredServices.map(service => (
              <tr key={service.id} className="border-b hover:bg-gray-50" data-testid={`service-row-${service.id}`}>
                <td className="px-4 py-2 capitalize">{service.platform}</td>
                <td className="px-4 py-2 text-sm">{service.service_type.replace(/_/g, ' ')}</td>
                <td className="px-4 py-2">{service.name_en}</td>
                <td className="px-4 py-2">{service.name_ar}</td>
                <td className="px-4 py-2 font-semibold text-green-600">${service.price}</td>
                <td className="px-4 py-2">{service.min_quantity}</td>
                <td className="px-4 py-2">{service.max_quantity}</td>
                <td className="px-4 py-2">
                  {service.active ? (
                    <span className="px-2 py-1 bg-green-100 text-green-800 rounded text-xs flex items-center w-fit">
                      <FaCheck className="mr-1" /> {t('active')}
                    </span>
                  ) : (
                    <span className="px-2 py-1 bg-red-100 text-red-800 rounded text-xs flex items-center w-fit">
                      <FaTimes className="mr-1" /> {t('inactive')}
                    </span>
                  )}
                </td>
                <td className="px-4 py-2">
                  <div className="flex space-x-2">
                    <button
                      onClick={() => handleOpenModal(service)}
                      className="text-blue-600 hover:text-blue-800"
                      data-testid={`edit-service-${service.id}`}
                    >
                      <FaEdit />
                    </button>
                    <button
                      onClick={() => handleDelete(service.id)}
                      className="text-red-600 hover:text-red-800"
                      data-testid={`delete-service-${service.id}`}
                    >
                      <FaTrash />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {filteredServices.length === 0 && (
          <div className="text-center py-8 text-gray-500">{t('noServicesFound')}</div>
        )}
      </div>

      {/* Add/Edit Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50" data-testid="service-modal">
          <div className="bg-white rounded-lg p-6 max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <h3 className="text-2xl font-bold mb-4" data-testid="modal-title">
              {editingService ? t('editService') : t('addService')}
            </h3>
            
            <form onSubmit={handleSubmit}>
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold mb-1">{t('platform')}</label>
                  <select
                    value={formData.platform}
                    onChange={(e) => setFormData({...formData, platform: e.target.value})}
                    className="w-full px-3 py-2 border rounded"
                    required
                    data-testid="modal-platform-select"
                  >
                    {platforms.map(p => (
                      <option key={p} value={p}>{p.charAt(0).toUpperCase() + p.slice(1)}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-semibold mb-1">{t('serviceType')}</label>
                  <select
                    value={formData.service_type}
                    onChange={(e) => setFormData({...formData, service_type: e.target.value})}
                    className="w-full px-3 py-2 border rounded"
                    required
                    data-testid="modal-type-select"
                  >
                    {serviceTypes.map(t => (
                      <option key={t} value={t}>{t.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-semibold mb-1">{t('nameEn')}</label>
                  <input
                    type="text"
                    value={formData.name_en}
                    onChange={(e) => setFormData({...formData, name_en: e.target.value})}
                    className="w-full px-3 py-2 border rounded"
                    required
                    data-testid="modal-name-en-input"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold mb-1">{t('nameAr')}</label>
                  <input
                    type="text"
                    value={formData.name_ar}
                    onChange={(e) => setFormData({...formData, name_ar: e.target.value})}
                    className="w-full px-3 py-2 border rounded"
                    required
                    data-testid="modal-name-ar-input"
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="block text-sm font-semibold mb-1">{t('descriptionEn')}</label>
                  <textarea
                    value={formData.description_en}
                    onChange={(e) => setFormData({...formData, description_en: e.target.value})}
                    className="w-full px-3 py-2 border rounded"
                    rows="2"
                    required
                    data-testid="modal-desc-en-input"
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="block text-sm font-semibold mb-1">{t('descriptionAr')}</label>
                  <textarea
                    value={formData.description_ar}
                    onChange={(e) => setFormData({...formData, description_ar: e.target.value})}
                    className="w-full px-3 py-2 border rounded"
                    rows="2"
                    required
                    data-testid="modal-desc-ar-input"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold mb-1">{t('pricePerThousand')}</label>
                  <input
                    type="number"
                    step="0.01"
                    value={formData.price}
                    onChange={(e) => setFormData({...formData, price: e.target.value})}
                    className="w-full px-3 py-2 border rounded"
                    required
                    data-testid="modal-price-input"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold mb-1">{t('minQuantity')}</label>
                  <input
                    type="number"
                    value={formData.min_quantity}
                    onChange={(e) => setFormData({...formData, min_quantity: e.target.value})}
                    className="w-full px-3 py-2 border rounded"
                    required
                    data-testid="modal-min-input"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold mb-1">{t('maxQuantity')}</label>
                  <input
                    type="number"
                    value={formData.max_quantity}
                    onChange={(e) => setFormData({...formData, max_quantity: e.target.value})}
                    className="w-full px-3 py-2 border rounded"
                    required
                    data-testid="modal-max-input"
                  />
                </div>

                <div className="flex items-center">
                  <label className="flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      checked={formData.active}
                      onChange={(e) => setFormData({...formData, active: e.target.checked})}
                      className="mr-2"
                      data-testid="modal-active-checkbox"
                    />
                    <span className="text-sm font-semibold">{t('active')}</span>
                  </label>
                </div>
              </div>

              <div className="flex space-x-4 mt-6">
                <button
                  type="submit"
                  className="flex-1 bg-blue-600 text-white py-2 rounded hover:bg-blue-700"
                  data-testid="modal-submit-btn"
                >
                  {editingService ? t('updateService') : t('createService')}
                </button>
                <button
                  type="button"
                  onClick={handleCloseModal}
                  className="flex-1 bg-gray-300 text-gray-700 py-2 rounded hover:bg-gray-400"
                  data-testid="modal-cancel-btn"
                >
                  {t('cancel')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default ManageServices;
