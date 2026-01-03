import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../contexts/AuthContext';
import { useLanguage } from '../contexts/LanguageContext';
import { useNavigate } from 'react-router-dom';
import { SiTiktok, SiInstagram, SiYoutube, SiFacebook, SiSnapchat } from 'react-icons/si';

const API_URL = process.env.REACT_APP_BACKEND_URL + '/api';

const platformIcons = {
  tiktok: SiTiktok,
  instagram: SiInstagram,
  youtube: SiYoutube,
  facebook: SiFacebook,
  twitter: SiFacebook, // Using Facebook icon as fallback for Twitter
  snapchat: SiSnapchat
};

const Services = () => {
  const { user, token, fetchUser } = useAuth();
  const { t, language } = useLanguage();
  const navigate = useNavigate();
  const [services, setServices] = useState([]);
  const [filteredServices, setFilteredServices] = useState([]);
  const [selectedPlatform, setSelectedPlatform] = useState('all');
  const [selectedServiceType, setSelectedServiceType] = useState('all');
  const [loading, setLoading] = useState(true);
  const [showOrderModal, setShowOrderModal] = useState(false);
  const [selectedService, setSelectedService] = useState(null);
  const [orderQuantity, setOrderQuantity] = useState('');
  const [orderLink, setOrderLink] = useState('');
  const [orderPrice, setOrderPrice] = useState(0);

  useEffect(() => {
    fetchServices();
  }, []);

  useEffect(() => {
    filterServices();
  }, [services, selectedPlatform, selectedServiceType]);

  useEffect(() => {
    if (selectedService && orderQuantity) {
      const price = (parseInt(orderQuantity) / 1000) * selectedService.price;
      setOrderPrice(price);
    } else {
      setOrderPrice(0);
    }
  }, [orderQuantity, selectedService]);

  const fetchServices = async () => {
    try {
      const response = await axios.get(`${API_URL}/services`);
      setServices(response.data);
      setFilteredServices(response.data);
    } catch (error) {
      console.error('Failed to fetch services:', error);
    } finally {
      setLoading(false);
    }
  };

  const filterServices = () => {
    let filtered = services;
    
    if (selectedPlatform !== 'all') {
      filtered = filtered.filter(s => s.platform === selectedPlatform);
    }
    
    if (selectedServiceType !== 'all') {
      filtered = filtered.filter(s => s.service_type === selectedServiceType);
    }
    
    setFilteredServices(filtered);
  };

  const handleOrderClick = (service) => {
    if (!user) {
      navigate('/login');
      return;
    }
    setSelectedService(service);
    setOrderQuantity(service.min_quantity.toString());
    setOrderLink('');
    setShowOrderModal(true);
  };

  const handleOrderSubmit = async (e) => {
    e.preventDefault();
    
    if (!user) {
      navigate('/login');
      return;
    }

    if (user.balance < orderPrice) {
      alert(t('insufficientBalance'));
      return;
    }

    try {
      await axios.post(
        `${API_URL}/orders`,
        {
          service_id: selectedService.id,
          quantity: parseInt(orderQuantity),
          link: orderLink
        },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      alert(t('orderSuccess'));
      setShowOrderModal(false);
      fetchUser();
      navigate('/orders');
    } catch (error) {
      alert('Order failed: ' + (error.response?.data?.detail || 'Unknown error'));
    }
  };

  const platforms = ['all', 'tiktok', 'instagram', 'youtube', 'facebook', 'twitter', 'snapchat'];
  const serviceTypes = ['all', 'followers', 'likes', 'video_views', 'live_views', 'live_clicks', 'comments', 'shares', 'saves', 'subscribers', 'retweets', 'story_views', 'post_reach', 'profile_visits', 'custom_comments', 'poll_votes', 'reactions'];

  if (loading) {
    return (
      <div className="flex justify-center items-center h-screen" data-testid="loading-services">
        {t('loading')}
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100 py-8" data-testid="services-page">
      <div className="container mx-auto px-4">
        <h1 className="text-4xl font-bold mb-8" data-testid="services-title">{t('servicesTitle')}</h1>

        {/* Filters */}
        <div className="bg-white p-6 rounded-lg shadow-lg mb-8">
          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <label className="block text-gray-700 mb-2 font-semibold" data-testid="platform-filter-label">
                {t('platform')}
              </label>
              <select
                value={selectedPlatform}
                onChange={(e) => setSelectedPlatform(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
                data-testid="platform-filter-select"
              >
                <option value="all">{t('allPlatforms')}</option>
                {platforms.slice(1).map(platform => (
                  <option key={platform} value={platform}>
                    {platform.charAt(0).toUpperCase() + platform.slice(1)}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-gray-700 mb-2 font-semibold" data-testid="service-type-filter-label">
                {t('serviceType')}
              </label>
              <select
                value={selectedServiceType}
                onChange={(e) => setSelectedServiceType(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
                data-testid="service-type-filter-select"
              >
                <option value="all">{t('allServices')}</option>
                {serviceTypes.slice(1).map(type => (
                  <option key={type} value={type}>
                    {t(type)}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Services Grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredServices.map(service => {
            const Icon = platformIcons[service.platform];
            return (
              <div key={service.id} className="bg-white p-6 rounded-lg shadow-lg hover:shadow-xl transition" data-testid={`service-card-${service.id}`}>
                <div className="flex items-center mb-4">
                  {Icon && <Icon className="text-3xl mr-3" />}
                  <h3 className="text-xl font-bold" data-testid={`service-name-${service.id}`}>
                    {language === 'ar' ? service.name_ar : service.name_en}
                  </h3>
                </div>
                <p className="text-gray-600 mb-4" data-testid={`service-description-${service.id}`}>
                  {language === 'ar' ? service.description_ar : service.description_en}
                </p>
                <div className="space-y-2 mb-4">
                  <div className="flex justify-between">
                    <span className="text-gray-600">{t('pricePerK')}:</span>
                    <span className="font-bold text-green-600" data-testid={`service-price-${service.id}`}>${service.price.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">{t('minOrder')}:</span>
                    <span className="font-semibold" data-testid={`service-min-${service.id}`}>{service.min_quantity}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">{t('maxOrder')}:</span>
                    <span className="font-semibold" data-testid={`service-max-${service.id}`}>{service.max_quantity}</span>
                  </div>
                </div>
                <button
                  onClick={() => handleOrderClick(service)}
                  className="w-full bg-blue-600 text-white py-2 rounded hover:bg-blue-700 transition"
                  data-testid={`order-btn-${service.id}`}
                >
                  {t('orderNow')}
                </button>
              </div>
            );
          })}
        </div>

        {filteredServices.length === 0 && (
          <div className="text-center py-12" data-testid="no-services">
            <p className="text-gray-600 text-xl">No services found with the selected filters.</p>
          </div>
        )}
      </div>

      {/* Order Modal */}
      {showOrderModal && selectedService && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50" data-testid="order-modal">
          <div className="bg-white rounded-lg p-8 max-w-md w-full">
            <h2 className="text-2xl font-bold mb-4" data-testid="order-modal-title">
              {t('createOrder')} - {language === 'ar' ? selectedService.name_ar : selectedService.name_en}
            </h2>
            <form onSubmit={handleOrderSubmit}>
              <div className="mb-4">
                <label className="block text-gray-700 mb-2" data-testid="order-quantity-label">{t('quantity')}</label>
                <input
                  type="number"
                  min={selectedService.min_quantity}
                  max={selectedService.max_quantity}
                  value={orderQuantity}
                  onChange={(e) => setOrderQuantity(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                  data-testid="order-quantity-input"
                />
                <p className="text-sm text-gray-500 mt-1">
                  Min: {selectedService.min_quantity} - Max: {selectedService.max_quantity}
                </p>
              </div>

              <div className="mb-4">
                <label className="block text-gray-700 mb-2" data-testid="order-link-label">{t('link')}</label>
                <input
                  type="url"
                  value={orderLink}
                  onChange={(e) => setOrderLink(e.target.value)}
                  placeholder="https://..."
                  className="w-full px-4 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                  data-testid="order-link-input"
                />
              </div>

              <div className="mb-6 p-4 bg-gray-100 rounded">
                <div className="flex justify-between mb-2">
                  <span className="font-semibold">{t('totalPrice')}:</span>
                  <span className="text-2xl font-bold text-green-600" data-testid="order-total-price">${orderPrice.toFixed(2)}</span>
                </div>
                {user && (
                  <div className="flex justify-between text-sm">
                    <span>Your Balance:</span>
                    <span className={user.balance >= orderPrice ? 'text-green-600' : 'text-red-600'} data-testid="order-user-balance">
                      ${user.balance.toFixed(2)}
                    </span>
                  </div>
                )}
              </div>

              <div className="flex space-x-4">
                <button
                  type="submit"
                  className="flex-1 bg-blue-600 text-white py-2 rounded hover:bg-blue-700 transition"
                  data-testid="order-submit-btn"
                >
                  {t('placeOrder')}
                </button>
                <button
                  type="button"
                  onClick={() => setShowOrderModal(false)}
                  className="flex-1 bg-gray-300 text-gray-700 py-2 rounded hover:bg-gray-400 transition"
                  data-testid="order-cancel-btn"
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

export default Services;
