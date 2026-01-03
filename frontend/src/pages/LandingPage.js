import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useLanguage } from '../contexts/LanguageContext';
import { useAuth } from '../contexts/AuthContext';
import { FaRocket, FaStar, FaShieldAlt, FaHeadset } from 'react-icons/fa';
import { SiTiktok, SiInstagram, SiYoutube, SiFacebook, SiSnapchat } from 'react-icons/si';

const LandingPage = () => {
  const navigate = useNavigate();
  const { t } = useLanguage();
  const { user, loading } = useAuth();

  // إذا كان المستخدم مسجل دخول، حوله للوحة الخدمات
  useEffect(() => {
    if (!loading && user) {
      navigate('/services');
    }
  }, [user, loading, navigate]);

  // إذا كان المستخدم مسجل دخول، حوله للوحة الخدمات
  useEffect(() => {
    if (!loading && user) {
      navigate('/services');
    }
  }, [user, loading, navigate]);

  // عرض شاشة تحميل أثناء التحقق من حالة المستخدم
  if (loading) {
    return (
      <div className="flex justify-center items-center h-screen">
        <div className="text-xl">Loading...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen" data-testid="landing-page">
      {/* Hero Section */}
      <section className="bg-gradient-to-r from-blue-600 to-purple-600 text-white py-20">
        <div className="container mx-auto px-4 text-center">
          <h1 className="text-5xl md:text-6xl font-bold mb-6" data-testid="hero-title">{t('heroTitle')}</h1>
          <p className="text-xl md:text-2xl mb-8" data-testid="hero-subtitle">{t('heroSubtitle')}</p>
          <button 
            onClick={() => navigate('/register')} 
            className="bg-white text-blue-600 px-8 py-4 rounded-lg text-lg font-semibold hover:bg-blue-50 transition transform hover:scale-105"
            data-testid="get-started-btn"
          >
            {t('getStarted')}
          </button>
        </div>
      </section>

      {/* Platforms Section */}
      <section className="py-16 bg-gray-50">
        <div className="container mx-auto px-4">
          <h2 className="text-4xl font-bold text-center mb-12" data-testid="platforms-title">Supported Platforms</h2>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-8">
            <div className="flex flex-col items-center" data-testid="platform-tiktok">
              <SiTiktok className="text-6xl text-black mb-2" />
              <span className="font-semibold">TikTok</span>
            </div>
            <div className="flex flex-col items-center" data-testid="platform-instagram">
              <SiInstagram className="text-6xl text-pink-600 mb-2" />
              <span className="font-semibold">Instagram</span>
            </div>
            <div className="flex flex-col items-center" data-testid="platform-youtube">
              <SiYoutube className="text-6xl text-red-600 mb-2" />
              <span className="font-semibold">YouTube</span>
            </div>
            <div className="flex flex-col items-center" data-testid="platform-facebook">
              <SiFacebook className="text-6xl text-blue-600 mb-2" />
              <span className="font-semibold">Facebook</span>
            </div>
            <div className="flex flex-col items-center" data-testid="platform-twitter">
              <div className="text-6xl text-blue-400 mb-2 font-bold">𝕏</div>
              <span className="font-semibold">X (Twitter)</span>
            </div>
            <div className="flex flex-col items-center" data-testid="platform-snapchat">
              <SiSnapchat className="text-6xl text-yellow-400 mb-2" />
              <span className="font-semibold">Snapchat</span>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-16">
        <div className="container mx-auto px-4">
          <h2 className="text-4xl font-bold text-center mb-12" data-testid="features-title">{t('whyChooseUs')}</h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            <div className="text-center p-6 bg-white rounded-lg shadow-lg" data-testid="feature-fast-delivery">
              <FaRocket className="text-5xl text-blue-600 mx-auto mb-4" />
              <h3 className="text-xl font-bold mb-2">{t('fastDelivery')}</h3>
              <p className="text-gray-600">{t('fastDeliveryDesc')}</p>
            </div>
            <div className="text-center p-6 bg-white rounded-lg shadow-lg" data-testid="feature-high-quality">
              <FaStar className="text-5xl text-yellow-500 mx-auto mb-4" />
              <h3 className="text-xl font-bold mb-2">{t('highQuality')}</h3>
              <p className="text-gray-600">{t('highQualityDesc')}</p>
            </div>
            <div className="text-center p-6 bg-white rounded-lg shadow-lg" data-testid="feature-secure-payment">
              <FaShieldAlt className="text-5xl text-green-600 mx-auto mb-4" />
              <h3 className="text-xl font-bold mb-2">{t('securePayment')}</h3>
              <p className="text-gray-600">{t('securePaymentDesc')}</p>
            </div>
            <div className="text-center p-6 bg-white rounded-lg shadow-lg" data-testid="feature-support">
              <FaHeadset className="text-5xl text-purple-600 mx-auto mb-4" />
              <h3 className="text-xl font-bold mb-2">{t('support247')}</h3>
              <p className="text-gray-600">{t('support247Desc')}</p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="bg-gradient-to-r from-purple-600 to-blue-600 text-white py-16">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-4xl font-bold mb-6" data-testid="cta-title">Ready to Boost Your Social Media?</h2>
          <button 
            onClick={() => navigate('/register')} 
            className="bg-white text-purple-600 px-8 py-4 rounded-lg text-lg font-semibold hover:bg-gray-100 transition transform hover:scale-105"
            data-testid="cta-btn"
          >
            {t('getStarted')}
          </button>
        </div>
      </section>
    </div>
  );
};

export default LandingPage;