import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../contexts/AuthContext';
import { useLanguage } from '../contexts/LanguageContext';
import { FaWallet, FaShoppingCart, FaClock, FaCheckCircle, FaUsers } from 'react-icons/fa';
import { useNavigate } from 'react-router-dom';

const API_URL = process.env.REACT_APP_BACKEND_URL + '/api';

const Dashboard = () => {
  const { user, token, fetchUser } = useAuth();
  const { t } = useLanguage();
  const navigate = useNavigate();
  const [stats, setStats] = useState({
    totalOrders: 0,
    pendingOrders: 0,
    completedOrders: 0
  });
  const [referralStats, setReferralStats] = useState(null);
  const [showDepositModal, setShowDepositModal] = useState(false);
  const [showWithdrawModal, setShowWithdrawModal] = useState(false);
  const [depositAmount, setDepositAmount] = useState('');
  const [depositMethod, setDepositMethod] = useState('stripe');
  const [withdrawAmount, setWithdrawAmount] = useState('');
  const [withdrawWallet, setWithdrawWallet] = useState('');

  useEffect(() => {
    fetchStats();
    fetchReferralStats();
  }, []);

  const fetchStats = async () => {
    try {
      const response = await axios.get(`${API_URL}/orders`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const orders = response.data;
      setStats({
        totalOrders: orders.length,
        pendingOrders: orders.filter(o => o.status === 'pending').length,
        completedOrders: orders.filter(o => o.status === 'completed').length
      });
    } catch (error) {
      console.error('Failed to fetch stats:', error);
    }
  };

  const fetchReferralStats = async () => {
    try {
      const response = await axios.get(`${API_URL}/referral/stats`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setReferralStats(response.data);
    } catch (error) {
      console.error('Failed to fetch referral stats:', error);
    }
  };

  const handleDeposit = async (e) => {
    e.preventDefault();
    try {
      await axios.post(
        `${API_URL}/payment/deposit`,
        { amount: parseFloat(depositAmount), method: depositMethod },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      alert('Deposit request submitted! (Payment integration pending - add API keys in .env)');
      setShowDepositModal(false);
      setDepositAmount('');
      fetchUser();
    } catch (error) {
      alert('Deposit failed: ' + (error.response?.data?.detail || 'Unknown error'));
    }
  };

  const handleWithdraw = async (e) => {
    e.preventDefault();
    
    if (parseFloat(withdrawAmount) > user.balance) {
      alert(t('insufficientBalance'));
      return;
    }
    
    try {
      await axios.post(
        `${API_URL}/payment/withdrawal`,
        { amount: parseFloat(withdrawAmount), wallet_address: withdrawWallet },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      alert('Withdrawal request submitted successfully!');
      setShowWithdrawModal(false);
      setWithdrawAmount('');
      setWithdrawWallet('');
      fetchUser();
    } catch (error) {
      alert('Withdrawal failed: ' + (error.response?.data?.detail || 'Unknown error'));
    }
  };

  if (!user) return <div className="flex justify-center items-center h-screen" data-testid="loading-dashboard">{t('loading')}</div>;

  return (
    <div className="min-h-screen bg-gray-100 py-8" data-testid="dashboard-page">
      <div className="container mx-auto px-4">
        <h1 className="text-4xl font-bold mb-8" data-testid="dashboard-title">{t('welcome')}, {user.name}!</h1>

        {/* Stats Cards */}
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <div className="bg-white p-6 rounded-lg shadow-lg" data-testid="balance-card">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 mb-1">{t('balance')}</p>
                <p className="text-3xl font-bold text-green-600" data-testid="balance-amount">${user.balance.toFixed(2)}</p>
              </div>
              <FaWallet className="text-4xl text-green-600" />
            </div>
            <button 
              onClick={() => setShowDepositModal(true)}
              className="mt-4 w-full bg-blue-600 text-white py-2 rounded hover:bg-blue-700 transition"
              data-testid="add-funds-btn"
            >
              {t('addFunds')}
            </button>
            <button 
              onClick={() => setShowWithdrawModal(true)}
              className="mt-2 w-full bg-green-600 text-white py-2 rounded hover:bg-green-700 transition"
              data-testid="withdraw-funds-btn"
            >
              {t('withdraw')}
            </button>
          </div>

          <div className="bg-white p-6 rounded-lg shadow-lg" data-testid="total-orders-card">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 mb-1">{t('totalOrders')}</p>
                <p className="text-3xl font-bold text-blue-600" data-testid="total-orders-count">{stats.totalOrders}</p>
              </div>
              <FaShoppingCart className="text-4xl text-blue-600" />
            </div>
          </div>

          <div className="bg-white p-6 rounded-lg shadow-lg" data-testid="pending-orders-card">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 mb-1">{t('pendingOrders')}</p>
                <p className="text-3xl font-bold text-yellow-600" data-testid="pending-orders-count">{stats.pendingOrders}</p>
              </div>
              <FaClock className="text-4xl text-yellow-600" />
            </div>
          </div>

          <div className="bg-white p-6 rounded-lg shadow-lg" data-testid="completed-orders-card">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 mb-1">{t('completedOrders')}</p>
                <p className="text-3xl font-bold text-green-600" data-testid="completed-orders-count">{stats.completedOrders}</p>
              </div>
              <FaCheckCircle className="text-4xl text-green-600" />
            </div>
          </div>
        </div>

        {/* Referral Stats */}
        {referralStats && (
          <div className="bg-white p-6 rounded-lg shadow-lg mb-8" data-testid="referral-stats-card">
            <h2 className="text-2xl font-bold mb-4 flex items-center" data-testid="referral-title">
              <FaUsers className="mr-2" /> {t('referralEarnings')}
            </h2>
            <div className="grid md:grid-cols-3 gap-4">
              <div data-testid="referred-count">
                <p className="text-gray-600">{t('referredUsers')}</p>
                <p className="text-2xl font-bold" data-testid="referred-users-count">{referralStats.referred_count}</p>
              </div>
              <div data-testid="total-earnings">
                <p className="text-gray-600">{t('totalEarnings')}</p>
                <p className="text-2xl font-bold text-green-600" data-testid="total-earnings-amount">${referralStats.total_earnings.toFixed(2)}</p>
              </div>
              <div>
                <button 
                  onClick={() => navigate('/referral')}
                  className="bg-purple-600 text-white px-6 py-2 rounded hover:bg-purple-700 transition"
                  data-testid="view-referral-btn"
                >
                  {t('referral')}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Quick Actions */}
        <div className="grid md:grid-cols-2 gap-6">
          <button 
            onClick={() => navigate('/services')}
            className="bg-gradient-to-r from-blue-600 to-purple-600 text-white p-8 rounded-lg shadow-lg hover:from-blue-700 hover:to-purple-700 transition"
            data-testid="browse-services-btn"
          >
            <h3 className="text-2xl font-bold mb-2">Browse Services</h3>
            <p>Explore our wide range of social media services</p>
          </button>
          <button 
            onClick={() => navigate('/orders')}
            className="bg-gradient-to-r from-green-600 to-teal-600 text-white p-8 rounded-lg shadow-lg hover:from-green-700 hover:to-teal-700 transition"
            data-testid="view-orders-btn"
          >
            <h3 className="text-2xl font-bold mb-2">View Orders</h3>
            <p>Check the status of your orders</p>
          </button>
        </div>
      </div>

      {/* Deposit Modal */}
      {showDepositModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50" data-testid="deposit-modal">
          <div className="bg-white rounded-lg p-8 max-w-md w-full">
            <h2 className="text-2xl font-bold mb-4" data-testid="deposit-modal-title">{t('depositTitle')}</h2>
            <form onSubmit={handleDeposit}>
              <div className="mb-4">
                <label className="block text-gray-700 mb-2" data-testid="amount-label">{t('amount')}</label>
                <input
                  type="number"
                  step="0.01"
                  min="1"
                  value={depositAmount}
                  onChange={(e) => setDepositAmount(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                  data-testid="amount-input"
                />
              </div>
              <div className="mb-6">
                <label className="block text-gray-700 mb-2" data-testid="payment-method-label">{t('paymentMethod')}</label>
                <select
                  value={depositMethod}
                  onChange={(e) => setDepositMethod(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
                  data-testid="payment-method-select"
                >
                  <option value="stripe">{t('creditCard')} (Stripe)</option>
                  <option value="paypal">PayPal</option>
                  <option value="crypto">Crypto (USDT)</option>
                </select>
              </div>
              <div className="flex space-x-4">
                <button
                  type="submit"
                  className="flex-1 bg-blue-600 text-white py-2 rounded hover:bg-blue-700 transition"
                  data-testid="deposit-submit-btn"
                >
                  {t('submit')}
                </button>
                <button
                  type="button"
                  onClick={() => setShowDepositModal(false)}
                  className="flex-1 bg-gray-300 text-gray-700 py-2 rounded hover:bg-gray-400 transition"
                  data-testid="deposit-cancel-btn"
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

export default Dashboard;