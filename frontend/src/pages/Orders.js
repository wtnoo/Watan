import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../contexts/AuthContext';
import { useLanguage } from '../contexts/LanguageContext';
import { FaClock, FaCheckCircle, FaTimes, FaCog } from 'react-icons/fa';

const API_URL = process.env.REACT_APP_BACKEND_URL + '/api';

const Orders = () => {
  const { token } = useAuth();
  const { t, language } = useLanguage();
  const [orders, setOrders] = useState([]);
  const [services, setServices] = useState({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchOrders();
    fetchServices();
  }, []);

  const fetchOrders = async () => {
    try {
      const response = await axios.get(`${API_URL}/orders`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setOrders(response.data.reverse()); // Most recent first
    } catch (error) {
      console.error('Failed to fetch orders:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchServices = async () => {
    try {
      const response = await axios.get(`${API_URL}/services`);
      const servicesMap = {};
      response.data.forEach(service => {
        servicesMap[service.id] = service;
      });
      setServices(servicesMap);
    } catch (error) {
      console.error('Failed to fetch services:', error);
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'pending':
        return <FaClock className="text-yellow-500" />;
      case 'processing':
        return <FaCog className="text-blue-500 animate-spin" />;
      case 'completed':
        return <FaCheckCircle className="text-green-500" />;
      case 'cancelled':
        return <FaTimes className="text-red-500" />;
      default:
        return null;
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'pending':
        return 'bg-yellow-100 text-yellow-800';
      case 'processing':
        return 'bg-blue-100 text-blue-800';
      case 'completed':
        return 'bg-green-100 text-green-800';
      case 'cancelled':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-screen" data-testid="loading-orders">
        {t('loading')}
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100 py-8" data-testid="orders-page">
      <div className="container mx-auto px-4">
        <h1 className="text-4xl font-bold mb-8" data-testid="orders-title">{t('myOrders')}</h1>

        {orders.length === 0 ? (
          <div className="bg-white p-12 rounded-lg shadow-lg text-center" data-testid="no-orders">
            <p className="text-gray-600 text-xl">You haven't placed any orders yet.</p>
            <a href="/services" className="text-blue-600 hover:underline mt-4 inline-block">
              Browse Services
            </a>
          </div>
        ) : (
          <div className="space-y-4">
            {orders.map(order => {
              const service = services[order.service_id];
              return (
                <div key={order.id} className="bg-white p-6 rounded-lg shadow-lg" data-testid={`order-card-${order.id}`}>
                  <div className="flex flex-col md:flex-row md:items-center md:justify-between">
                    <div className="flex-1">
                      <div className="flex items-center mb-2">
                        {getStatusIcon(order.status)}
                        <span className={`ml-2 px-3 py-1 rounded-full text-sm font-semibold ${getStatusColor(order.status)}`} data-testid={`order-status-${order.id}`}>
                          {t(order.status)}
                        </span>
                      </div>
                      <h3 className="text-xl font-bold mb-2" data-testid={`order-service-name-${order.id}`}>
                        {service ? (language === 'ar' ? service.name_ar : service.name_en) : 'Service'}
                      </h3>
                      <p className="text-gray-600 mb-1" data-testid={`order-quantity-${order.id}`}>
                        <span className="font-semibold">{t('quantity')}:</span> {order.quantity}
                      </p>
                      <p className="text-gray-600 mb-1" data-testid={`order-link-${order.id}`}>
                        <span className="font-semibold">{t('link')}:</span>{' '}
                        <a href={order.link} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">
                          {order.link.length > 50 ? order.link.substring(0, 50) + '...' : order.link}
                        </a>
                      </p>
                      <p className="text-gray-600" data-testid={`order-date-${order.id}`}>
                        <span className="font-semibold">{t('date')}:</span> {new Date(order.created_at).toLocaleDateString()}
                      </p>
                    </div>
                    <div className="mt-4 md:mt-0 md:ml-6 text-right">
                      <p className="text-2xl font-bold text-green-600" data-testid={`order-price-${order.id}`}>
                        ${order.total_price.toFixed(2)}
                      </p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default Orders;