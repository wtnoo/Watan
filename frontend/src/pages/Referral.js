import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../contexts/AuthContext';
import { useLanguage } from '../contexts/LanguageContext';
import { FaCopy, FaUsers, FaDollarSign, FaGift } from 'react-icons/fa';

const API_URL = process.env.REACT_APP_BACKEND_URL + '/api';

const Referral = () => {
  const { user, token } = useAuth();
  const { t } = useLanguage();
  const [referralStats, setReferralStats] = useState(null);
  const [copied, setCopied] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchReferralStats();
  }, []);

  const fetchReferralStats = async () => {
    try {
      const response = await axios.get(`${API_URL}/referral/stats`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setReferralStats(response.data);
    } catch (error) {
      console.error('Failed to fetch referral stats:', error);
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const referralLink = `${window.location.origin}/register?ref=${user?.referral_code}`;

  if (loading || !referralStats) {
    return (
      <div className="flex justify-center items-center h-screen" data-testid="loading-referral">
        {t('loading')}
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100 py-8" data-testid="referral-page">
      <div className="container mx-auto px-4 max-w-4xl">
        <h1 className="text-4xl font-bold mb-8 text-center" data-testid="referral-title">{t('referralTitle')}</h1>

        {/* Info Banner */}
        <div className="bg-gradient-to-r from-purple-600 to-blue-600 text-white p-6 rounded-lg shadow-lg mb-8" data-testid="referral-info-banner">
          <div className="flex items-center mb-4">
            <FaGift className="text-4xl mr-4" />
            <div>
              <h2 className="text-2xl font-bold">Earn 10% Commission!</h2>
              <p className="text-lg">{t('earn10Percent')}</p>
            </div>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white p-6 rounded-lg shadow-lg" data-testid="referred-users-card">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 mb-1">{t('referredUsers')}</p>
                <p className="text-3xl font-bold text-blue-600" data-testid="referred-users-count">{referralStats.referred_count}</p>
              </div>
              <FaUsers className="text-4xl text-blue-600" />
            </div>
          </div>

          <div className="bg-white p-6 rounded-lg shadow-lg" data-testid="total-earnings-card">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 mb-1">{t('totalEarnings')}</p>
                <p className="text-3xl font-bold text-green-600" data-testid="total-earnings-amount">${referralStats.total_earnings.toFixed(2)}</p>
              </div>
              <FaDollarSign className="text-4xl text-green-600" />
            </div>
          </div>

          <div className="bg-white p-6 rounded-lg shadow-lg" data-testid="commission-rate-card">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 mb-1">Commission Rate</p>
                <p className="text-3xl font-bold text-purple-600">10%</p>
              </div>
              <FaGift className="text-4xl text-purple-600" />
            </div>
          </div>
        </div>

        {/* Referral Code & Link */}
        <div className="bg-white p-6 rounded-lg shadow-lg mb-8">
          <div className="mb-6">
            <label className="block text-gray-700 font-semibold mb-2" data-testid="referral-code-label">{t('yourReferralCode')}</label>
            <div className="flex">
              <input
                type="text"
                value={user?.referral_code}
                readOnly
                className="flex-1 px-4 py-3 border border-gray-300 rounded-l bg-gray-50 text-lg font-mono"
                data-testid="referral-code-input"
              />
              <button
                onClick={() => copyToClipboard(user?.referral_code)}
                className="bg-blue-600 text-white px-6 py-3 rounded-r hover:bg-blue-700 transition flex items-center"
                data-testid="copy-code-btn"
              >
                <FaCopy className="mr-2" />
                {copied ? t('copied') : t('copyCode')}
              </button>
            </div>
          </div>

          <div>
            <label className="block text-gray-700 font-semibold mb-2" data-testid="referral-link-label">{t('referralLink')}</label>
            <div className="flex">
              <input
                type="text"
                value={referralLink}
                readOnly
                className="flex-1 px-4 py-3 border border-gray-300 rounded-l bg-gray-50 text-sm"
                data-testid="referral-link-input"
              />
              <button
                onClick={() => copyToClipboard(referralLink)}
                className="bg-purple-600 text-white px-6 py-3 rounded-r hover:bg-purple-700 transition flex items-center"
                data-testid="copy-link-btn"
              >
                <FaCopy className="mr-2" />
                {copied ? t('copied') : t('copyCode')}
              </button>
            </div>
          </div>
        </div>

        {/* Referred Users List */}
        {referralStats.referred_users && referralStats.referred_users.length > 0 && (
          <div className="bg-white p-6 rounded-lg shadow-lg">
            <h2 className="text-2xl font-bold mb-4" data-testid="referred-users-list-title">{t('referredUsers')}</h2>
            <div className="space-y-3">
              {referralStats.referred_users.map((refUser, index) => (
                <div key={refUser.id} className="flex items-center justify-between p-4 bg-gray-50 rounded" data-testid={`referred-user-${index}`}>
                  <div>
                    <p className="font-semibold" data-testid={`referred-user-name-${index}`}>{refUser.name}</p>
                    <p className="text-sm text-gray-600" data-testid={`referred-user-email-${index}`}>{refUser.email}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm text-gray-600">{t('date')}</p>
                    <p className="text-sm font-semibold" data-testid={`referred-user-date-${index}`}>
                      {new Date(refUser.created_at).toLocaleDateString()}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Referral;