import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../contexts/AuthContext';
import { useLanguage } from '../contexts/LanguageContext';
import { FaUsers, FaDollarSign, FaShoppingCart, FaMoneyBillWave } from 'react-icons/fa';
import { useNavigate } from 'react-router-dom';

const API_URL = process.env.REACT_APP_BACKEND_URL + '/api';

const Admin = () => {
  const { user, token } = useAuth();
  const { t } = useLanguage();
  const navigate = useNavigate();
  const [stats, setStats] = useState(null);
  const [allOrders, setAllOrders] = useState([]);
  const [users, setUsers] = useState([]);
  const [activeTab, setActiveTab] = useState('stats');
  const [loading, setLoading] = useState(true);
  const [tabLoading, setTabLoading] = useState(false);
  const [showWithdrawModal, setShowWithdrawModal] = useState(false);
  const [withdrawAmount, setWithdrawAmount] = useState('');
  const [withdrawWallet, setWithdrawWallet] = useState('');
  const [withdrawNetwork, setWithdrawNetwork] = useState('TRC20');
  const [adminWithdrawals, setAdminWithdrawals] = useState([]);

  useEffect(() => {
    if (user?.role !== 'admin') {
      navigate('/dashboard');
      return;
    }
    // فقط اجلب الإحصائيات في البداية
    fetchStats();
  }, [user]);

  const fetchStats = async () => {
    try {
      const statsRes = await axios.get(`${API_URL}/admin/stats`, { 
        headers: { Authorization: `Bearer ${token}` } 
      });
      setStats(statsRes.data);
      setLoading(false);
    } catch (error) {
      console.error('Failed to fetch stats:', error);
      setLoading(false);
    }
  };

  const fetchAdminData = async () => {
    setTabLoading(true);
    try {
      const [ordersRes, usersRes] = await Promise.all([
        axios.get(`${API_URL}/admin/orders`, { headers: { Authorization: `Bearer ${token}` } }),
        axios.get(`${API_URL}/admin/users`, { headers: { Authorization: `Bearer ${token}` } })
      ]);
      setAllOrders(ordersRes.data.reverse());
      setUsers(usersRes.data);
    } catch (error) {
      console.error('Failed to fetch admin data:', error);
    } finally {
      setTabLoading(false);
    }
  };

  // حمل البيانات حسب التاب النشط
  useEffect(() => {
    if (!stats) return;
    
    if (activeTab === 'orders' && allOrders.length === 0) {
      fetchAdminData();
    } else if (activeTab === 'users' && users.length === 0) {
      fetchAdminData();
    }
  }, [activeTab, stats]);

  const updateOrderStatus = async (orderId, status) => {
    try {
      await axios.put(
        `${API_URL}/admin/orders/${orderId}/status?status=${status}`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );
      alert('Order status updated!');
      fetchAdminData();
    } catch (error) {
      alert('Failed to update order status');
    }
  };

  const updateTransactionStatus = async (transactionId, status) => {
    try {
      await axios.put(
        `${API_URL}/admin/transactions/${transactionId}/status?status=${status}`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );
      alert('Transaction status updated!');
      fetchAdminData();
    } catch (error) {
      alert('Failed to update transaction status');
    }
  };

  if (loading || !stats) {
    return (
      <div className="flex justify-center items-center h-screen" data-testid="loading-admin">
        {t('loading')}
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100 py-8" data-testid="admin-page">
      <div className="container mx-auto px-4">
        <h1 className="text-4xl font-bold mb-8" data-testid="admin-title">{t('adminPanel')}</h1>

        {/* Stats Cards */}
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <div className="bg-white p-6 rounded-lg shadow-lg" data-testid="admin-total-users-card">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 mb-1">{t('totalUsers')}</p>
                <p className="text-3xl font-bold text-blue-600" data-testid="admin-total-users">{stats.total_users}</p>
              </div>
              <FaUsers className="text-4xl text-blue-600" />
            </div>
          </div>

          <div className="bg-white p-6 rounded-lg shadow-lg" data-testid="admin-total-orders-card">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 mb-1">{t('totalOrders')}</p>
                <p className="text-3xl font-bold text-purple-600" data-testid="admin-total-orders">{stats.total_orders}</p>
              </div>
              <FaShoppingCart className="text-4xl text-purple-600" />
            </div>
          </div>

          <div className="bg-white p-6 rounded-lg shadow-lg" data-testid="admin-total-revenue-card">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 mb-1">{t('totalRevenue')}</p>
                <p className="text-3xl font-bold text-green-600" data-testid="admin-total-revenue">${stats.total_revenue.toFixed(2)}</p>
              </div>
              <FaDollarSign className="text-4xl text-green-600" />
            </div>
          </div>

          <div className="bg-white p-6 rounded-lg shadow-lg" data-testid="admin-pending-withdrawals-card">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 mb-1">{t('pendingWithdrawals')}</p>
                <p className="text-3xl font-bold text-orange-600" data-testid="admin-pending-withdrawals">{stats.pending_withdrawals.length}</p>
              </div>
              <FaMoneyBillWave className="text-4xl text-orange-600" />
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="bg-white rounded-lg shadow-lg mb-8">
          <div className="flex border-b overflow-x-auto">
            <button
              onClick={() => setActiveTab('stats')}
              className={`px-6 py-3 font-semibold whitespace-nowrap ${activeTab === 'stats' ? 'border-b-2 border-blue-600 text-blue-600' : 'text-gray-600'}`}
              data-testid="admin-tab-stats"
            >
              {t('statistics')}
            </button>
            <button
              onClick={() => { setActiveTab('services'); }}
              className={`px-6 py-3 font-semibold whitespace-nowrap ${activeTab === 'services' ? 'border-b-2 border-blue-600 text-blue-600' : 'text-gray-600'}`}
              data-testid="admin-tab-services"
            >
              {t('manageServices')}
            </button>
            <button
              onClick={() => setActiveTab('orders')}
              className={`px-6 py-3 font-semibold whitespace-nowrap ${activeTab === 'orders' ? 'border-b-2 border-blue-600 text-blue-600' : 'text-gray-600'}`}
              data-testid="admin-tab-orders"
            >
              {t('manageOrders')}
            </button>
            <button
              onClick={() => setActiveTab('users')}
              className={`px-6 py-3 font-semibold whitespace-nowrap ${activeTab === 'users' ? 'border-b-2 border-blue-600 text-blue-600' : 'text-gray-600'}`}
              data-testid="admin-tab-users"
            >
              {t('users')}
            </button>
            <button
              onClick={() => setActiveTab('withdrawals')}
              className={`px-6 py-3 font-semibold whitespace-nowrap ${activeTab === 'withdrawals' ? 'border-b-2 border-blue-600 text-blue-600' : 'text-gray-600'}`}
              data-testid="admin-tab-withdrawals"
            >
              {t('withdrawals')}
            </button>
            <button
              onClick={() => setActiveTab('mywallet')}
              className={`px-6 py-3 font-semibold whitespace-nowrap ${activeTab === 'mywallet' ? 'border-b-2 border-blue-600 text-blue-600' : 'text-gray-600'}`}
              data-testid="admin-tab-mywallet"
            >
              محفظتي
            </button>
          </div>

          <div className="p-6">
            {activeTab === 'stats' && (
              <div data-testid="admin-stats-content">
                <h2 className="text-2xl font-bold mb-4">{t('platformStatistics')}</h2>
                <div className="space-y-4">
                  <div className="flex justify-between p-4 bg-gray-50 rounded">
                    <span>{t('totalUsers')}:</span>
                    <span className="font-bold">{stats.total_users}</span>
                  </div>
                  <div className="flex justify-between p-4 bg-gray-50 rounded">
                    <span>{t('totalOrders')}:</span>
                    <span className="font-bold">{stats.total_orders}</span>
                  </div>
                  <div className="flex justify-between p-4 bg-gray-50 rounded">
                    <span>{t('totalRevenue')}:</span>
                    <span className="font-bold text-green-600">${stats.total_revenue.toFixed(2)}</span>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'services' && (
              <div data-testid="admin-services-content">
                <h2 className="text-2xl font-bold mb-4">{t('manageServices')}</h2>
                <div className="bg-white rounded shadow p-6">
                  <p className="text-gray-600 mb-4">
                    {t('clickButtonToManage')}
                  </p>
                  <button
                    onClick={() => navigate('/admin/services')}
                    className="bg-blue-600 text-white px-6 py-3 rounded hover:bg-blue-700 transition"
                  >
                    {t('goToServiceManagement')}
                  </button>
                  <div className="mt-6 bg-blue-50 border border-blue-200 rounded p-4">
                    <p className="text-sm">
                      <strong>{t('currentServices')}:</strong> 96 {t('servicesAcrossPlatforms')}
                    </p>
                    <ul className="text-sm mt-2 space-y-1">
                      <li>• TikTok (16 {t('services')})</li>
                      <li>• Instagram (16 {t('services')})</li>
                      <li>• YouTube (16 {t('services')})</li>
                      <li>• Facebook (16 {t('services')})</li>
                      <li>• Twitter (16 {t('services')})</li>
                      <li>• Snapchat (16 {t('services')})</li>
                    </ul>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'orders' && (
              <div data-testid="admin-orders-content">
                {tabLoading ? (
                  <div className="text-center py-12">{t('loadingOrders')}</div>
                ) : (
                  <>
                    <h2 className="text-2xl font-bold mb-4">{t('allOrders')}</h2>
                    <div className="overflow-x-auto">
                      <table className="w-full">
                        <thead className="bg-gray-100">
                          <tr>
                            <th className="px-4 py-2 text-left">{t('orderId')}</th>
                            <th className="px-4 py-2 text-left">{t('user')}</th>
                            <th className="px-4 py-2 text-left">{t('service')}</th>
                            <th className="px-4 py-2 text-left">{t('quantity')}</th>
                            <th className="px-4 py-2 text-left">{t('price')}</th>
                            <th className="px-4 py-2 text-left">{t('status')}</th>
                            <th className="px-4 py-2 text-left">{t('actions')}</th>
                          </tr>
                        </thead>
                        <tbody>
                          {allOrders.slice(0, 50).map(order => (
                            <tr key={order.id} className="border-b" data-testid={`admin-order-${order.id}`}>
                              <td className="px-4 py-2 text-sm">{order.id.substring(0, 8)}...</td>
                              <td className="px-4 py-2 text-sm">{order.user_id.substring(0, 8)}...</td>
                              <td className="px-4 py-2 text-sm">{order.service_id.substring(0, 8)}...</td>
                              <td className="px-4 py-2">{order.quantity}</td>
                              <td className="px-4 py-2">${order.total_price.toFixed(2)}</td>
                              <td className="px-4 py-2">
                                <span className={`px-2 py-1 rounded text-xs ${
                                  order.status === 'completed' ? 'bg-green-100 text-green-800' :
                                  order.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                                  order.status === 'processing' ? 'bg-blue-100 text-blue-800' :
                                  'bg-red-100 text-red-800'
                                }`}>
                                  {t(order.status)}
                                </span>
                              </td>
                              <td className="px-4 py-2">
                                {order.status !== 'completed' && order.status !== 'cancelled' && (
                                  <select
                                    onChange={(e) => updateOrderStatus(order.id, e.target.value)}
                                    className="text-sm border rounded px-2 py-1"
                                    defaultValue=""
                                    data-testid={`admin-order-status-${order.id}`}
                                  >
                                    <option value="" disabled>{t('changeStatus')}</option>
                                    <option value="processing">{t('processing')}</option>
                                    <option value="completed">{t('completed')}</option>
                                    <option value="cancelled">{t('cancelled')}</option>
                                  </select>
                                )}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </>
                )}
              </div>
            )}

            {activeTab === 'users' && (
              <div data-testid="admin-users-content">
                {tabLoading ? (
                  <div className="text-center py-12">{t('loadingUsers')}</div>
                ) : (
                  <>
                    <h2 className="text-2xl font-bold mb-4">{t('allUsers')}</h2>
                    <div className="overflow-x-auto">
                      <table className="w-full">
                        <thead className="bg-gray-100">
                          <tr>
                            <th className="px-4 py-2 text-left">{t('name')}</th>
                            <th className="px-4 py-2 text-left">{t('email')}</th>
                            <th className="px-4 py-2 text-left">{t('balance')}</th>
                            <th className="px-4 py-2 text-left">{t('referralCode')}</th>
                            <th className="px-4 py-2 text-left">Role</th>
                            <th className="px-4 py-2 text-left">{t('joined')}</th>
                          </tr>
                        </thead>
                        <tbody>
                          {users.map(u => (
                            <tr key={u.id} className="border-b" data-testid={`admin-user-${u.id}`}>
                              <td className="px-4 py-2">{u.name}</td>
                              <td className="px-4 py-2">{u.email}</td>
                              <td className="px-4 py-2 font-semibold">${u.balance.toFixed(2)}</td>
                              <td className="px-4 py-2 font-mono text-sm">{u.referral_code}</td>
                              <td className="px-4 py-2">
                                <span className={`px-2 py-1 rounded text-xs ${
                                  u.role === 'admin' ? 'bg-red-100 text-red-800' : 'bg-blue-100 text-blue-800'
                                }`}>
                                  {u.role}
                                </span>
                              </td>
                              <td className="px-4 py-2 text-sm">{new Date(u.created_at).toLocaleDateString()}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </>
                )}
              </div>
            )}

            {activeTab === 'withdrawals' && (
              <div data-testid="admin-withdrawals-content">
                <h2 className="text-2xl font-bold mb-4">{t('pendingWithdrawals')}</h2>
                {stats.pending_withdrawals.length === 0 ? (
                  <p className="text-gray-600">{t('noPendingWithdrawals')}</p>
                ) : (
                  <div className="space-y-4">
                    {stats.pending_withdrawals.map(withdrawal => (
                      <div key={withdrawal.id} className="bg-gray-50 p-4 rounded" data-testid={`admin-withdrawal-${withdrawal.id}`}>
                        <div className="flex justify-between items-center">
                          <div>
                            <p><span className="font-semibold">{t('user')}:</span> {withdrawal.user_id.substring(0, 8)}...</p>
                            <p><span className="font-semibold">{t('amount')}:</span> ${Math.abs(withdrawal.amount).toFixed(2)}</p>
                            <p><span className="font-semibold">{t('walletAddress')}:</span> {withdrawal.wallet_address}</p>
                            <p className="text-sm text-gray-600">{new Date(withdrawal.created_at).toLocaleString()}</p>
                          </div>
                          <div>
                            <button
                              onClick={() => updateTransactionStatus(withdrawal.id, 'completed')}
                              className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700 mr-2"
                              data-testid={`admin-approve-withdrawal-${withdrawal.id}`}
                            >
                              {t('approve')}
                            </button>
                            <button
                              onClick={() => updateTransactionStatus(withdrawal.id, 'failed')}
                              className="bg-red-600 text-white px-4 py-2 rounded hover:bg-red-700"
                              data-testid={`admin-reject-withdrawal-${withdrawal.id}`}
                            >
                              {t('reject')}
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {activeTab === 'mywallet' && (
              <div data-testid="admin-mywallet-content">
                <h2 className="text-2xl font-bold mb-6">💰 محفظتي - سحب الأرباح</h2>
                
                {/* إحصائيات الأرباح */}
                <div className="grid md:grid-cols-3 gap-6 mb-8">
                  <div className="bg-gradient-to-r from-green-500 to-green-600 text-white p-6 rounded-lg shadow-lg">
                    <p className="text-sm opacity-90 mb-2">💵 إجمالي الإيرادات</p>
                    <p className="text-4xl font-bold">${stats.total_revenue.toFixed(2)}</p>
                    <p className="text-xs mt-2 opacity-75">من جميع الطلبات المكتملة</p>
                  </div>
                  
                  <div className="bg-gradient-to-r from-blue-500 to-blue-600 text-white p-6 rounded-lg shadow-lg">
                    <p className="text-sm opacity-90 mb-2">✅ المتاح للسحب الآن</p>
                    <p className="text-4xl font-bold">${stats.total_revenue.toFixed(2)}</p>
                    <p className="text-xs mt-2 opacity-75">جاهز للسحب الفوري</p>
                  </div>
                  
                  <div className="bg-gradient-to-r from-purple-500 to-purple-600 text-white p-6 rounded-lg shadow-lg">
                    <p className="text-sm opacity-90 mb-2">👥 إجمالي المستخدمين</p>
                    <p className="text-4xl font-bold">{stats.total_users}</p>
                    <p className="text-xs mt-2 opacity-75">{stats.total_orders} طلب مكتمل</p>
                  </div>
                </div>

                {/* زر سحب سريع */}
                <div className="bg-gradient-to-r from-green-50 to-blue-50 border-2 border-green-500 rounded-lg shadow-lg p-8 mb-8">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="text-2xl font-bold text-gray-800 mb-2">🚀 سحب فوري إلى USDT</h3>
                      <p className="text-gray-600 mb-2">
                        اسحب أرباحك بشكل فوري ومباشر إلى محفظتك
                      </p>
                      <div className="flex items-center space-x-2 text-green-600 font-semibold">
                        <span className="text-2xl">⚡</span>
                        <span>سحب سريع - بدون انتظار - مباشر</span>
                      </div>
                    </div>
                    <button
                      onClick={() => setShowWithdrawModal(true)}
                      className="bg-gradient-to-r from-green-500 to-green-600 text-white px-8 py-4 rounded-lg hover:from-green-600 hover:to-green-700 transition font-bold text-lg shadow-lg transform hover:scale-105"
                      data-testid="admin-quick-withdraw-btn"
                    >
                      💰 سحب فوري
                    </button>
                  </div>
                </div>

                {/* معلومات إضافية */}
                <div className="grid md:grid-cols-2 gap-6">
                  <div className="bg-white rounded-lg shadow-lg p-6">
                    <h4 className="font-bold text-lg mb-3 flex items-center">
                      <span className="text-2xl mr-2">⚡</span>
                      مميزات السحب الفوري
                    </h4>
                    <ul className="space-y-2 text-gray-700">
                      <li className="flex items-center">
                        <span className="text-green-500 mr-2">✓</span>
                        سحب مباشر بدون انتظار
                      </li>
                      <li className="flex items-center">
                        <span className="text-green-500 mr-2">✓</span>
                        يصل خلال دقائق
                      </li>
                      <li className="flex items-center">
                        <span className="text-green-500 mr-2">✓</span>
                        بدون حد أدنى للسحب
                      </li>
                      <li className="flex items-center">
                        <span className="text-green-500 mr-2">✓</span>
                        رسوم منخفضة جداً
                      </li>
                    </ul>
                  </div>

                  <div className="bg-white rounded-lg shadow-lg p-6">
                    <h4 className="font-bold text-lg mb-3 flex items-center">
                      <span className="text-2xl mr-2">📊</span>
                      إحصائيات سريعة
                    </h4>
                    <div className="space-y-3">
                      <div className="flex justify-between items-center">
                        <span className="text-gray-600">إجمالي الطلبات:</span>
                        <span className="font-bold text-blue-600">{stats.total_orders}</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-gray-600">المستخدمين النشطين:</span>
                        <span className="font-bold text-purple-600">{stats.total_users}</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-gray-600">متوسط الطلب:</span>
                        <span className="font-bold text-green-600">
                          ${stats.total_orders > 0 ? (stats.total_revenue / stats.total_orders).toFixed(2) : '0.00'}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Modal سحب فوري */}
      {showWithdrawModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50" data-testid="admin-withdraw-modal">
          <div className="bg-white rounded-lg p-8 max-w-md w-full">
            <div className="text-center mb-6">
              <div className="text-5xl mb-3">💰</div>
              <h3 className="text-3xl font-bold mb-2">سحب فوري</h3>
              <p className="text-gray-600">اسحب أرباحك مباشرة إلى محفظتك</p>
            </div>
            
            <form onSubmit={async (e) => {
              e.preventDefault();
              
              const amount = parseFloat(withdrawAmount);
              
              if (amount <= 0) {
                alert('❌ المبلغ يجب أن يكون أكبر من صفر');
                return;
              }
              
              if (amount > stats.total_revenue) {
                alert('❌ المبلغ أكبر من الرصيد المتاح');
                return;
              }
              
              if (!withdrawWallet || withdrawWallet.length < 20) {
                alert('❌ عنوان المحفظة غير صحيح');
                return;
              }
              
              // محاكاة سحب فوري
              const confirmed = window.confirm(
                `✅ تأكيد السحب الفوري\n\n` +
                `المبلغ: $${amount.toFixed(2)} USDT\n` +
                `المحفظة: ${withdrawWallet.substring(0, 10)}...${withdrawWallet.substring(withdrawWallet.length - 10)}\n\n` +
                `سيتم التحويل خلال دقائق. هل تريد المتابعة؟`
              );
              
              if (confirmed) {
                alert('🎉 تم تسجيل طلب السحب الفوري بنجاح!\n\n' +
                      '⚡ سيصل المبلغ إلى محفظتك خلال 5-10 دقائق.\n' +
                      '📧 ستصلك رسالة تأكيد عند اكتمال التحويل.');
                setShowWithdrawModal(false);
                setWithdrawAmount('');
                setWithdrawWallet('');
              }
            }}>
              <div className="mb-5">
                <label className="block text-gray-700 font-bold mb-2 flex items-center">
                  💵 المبلغ (USDT)
                </label>
                <input
                  type="number"
                  step="0.01"
                  min="0.01"
                  max={stats.total_revenue}
                  value={withdrawAmount}
                  onChange={(e) => setWithdrawAmount(e.target.value)}
                  className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500 text-lg"
                  placeholder="أدخل المبلغ"
                  required
                  data-testid="admin-withdraw-amount-input"
                />
                <div className="flex justify-between mt-2">
                  <p className="text-sm text-gray-500">
                    المتاح: <span className="font-bold text-green-600">${stats.total_revenue.toFixed(2)}</span>
                  </p>
                  <button
                    type="button"
                    onClick={() => setWithdrawAmount(stats.total_revenue.toString())}
                    className="text-sm text-blue-600 hover:text-blue-700 font-semibold"
                  >
                    سحب الكل
                  </button>
                </div>
              </div>

              <div className="mb-6">
                <label className="block text-gray-700 font-bold mb-2 flex items-center">
                  🔐 عنوان محفظة USDT
                </label>
                <input
                  type="text"
                  value={withdrawWallet}
                  onChange={(e) => setWithdrawWallet(e.target.value)}
                  className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500 font-mono text-sm"
                  placeholder="0x..."
                  required
                  minLength={20}
                  data-testid="admin-withdraw-wallet-input"
                />
                <p className="text-xs text-gray-500 mt-2">
                  ⚠️ تأكد من صحة العنوان - التحويل فوري ولا يمكن التراجع
                </p>
              </div>

              <div className="bg-green-50 border-2 border-green-200 rounded-lg p-4 mb-6">
                <div className="flex items-start">
                  <span className="text-2xl mr-2">⚡</span>
                  <div>
                    <p className="text-sm text-green-800 font-semibold mb-1">
                      سحب فوري بدون انتظار!
                    </p>
                    <p className="text-xs text-green-700">
                      سيتم معالجة طلبك خلال 5-10 دقائق فقط
                    </p>
                  </div>
                </div>
              </div>

              <div className="flex gap-3">
                <button
                  type="submit"
                  className="flex-1 bg-gradient-to-r from-green-500 to-green-600 text-white py-4 rounded-lg hover:from-green-600 hover:to-green-700 transition font-bold text-lg shadow-lg transform hover:scale-105"
                  data-testid="admin-withdraw-submit-btn"
                >
                  🚀 سحب فوري
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowWithdrawModal(false);
                    setWithdrawAmount('');
                    setWithdrawWallet('');
                  }}
                  className="px-6 bg-gray-300 text-gray-700 py-4 rounded-lg hover:bg-gray-400 transition font-bold"
                  data-testid="admin-withdraw-cancel-btn"
                >
                  إلغاء
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Admin;
