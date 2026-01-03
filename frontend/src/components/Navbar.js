import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useLanguage } from '../contexts/LanguageContext';
import { FaGlobe, FaUserCircle, FaBars, FaTimes } from 'react-icons/fa';

const Navbar = () => {
  const { user, logout } = useAuth();
  const { language, toggleLanguage, t } = useLanguage();
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <nav className="bg-gradient-to-r from-blue-600 to-purple-600 text-white shadow-lg" data-testid="navbar">
      <div className="container mx-auto px-4">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <Link to="/" className="text-2xl font-bold" data-testid="logo-link">
            {t('platformName')}
          </Link>

          {/* Desktop Menu */}
          <div className="hidden md:flex items-center space-x-6">
            <Link to="/" className="hover:text-blue-200 transition" data-testid="nav-home">{t('home')}</Link>
            <Link to="/services" className="hover:text-blue-200 transition" data-testid="nav-services">{t('services')}</Link>
            
            {user ? (
              <>
                <Link to="/dashboard" className="hover:text-blue-200 transition" data-testid="nav-dashboard">{t('dashboard')}</Link>
                <Link to="/orders" className="hover:text-blue-200 transition" data-testid="nav-orders">{t('orders')}</Link>
                <Link to="/referral" className="hover:text-blue-200 transition" data-testid="nav-referral">{t('referral')}</Link>
                {user.role === 'admin' && (
                  <Link to="/admin" className="hover:text-blue-200 transition" data-testid="nav-admin">{t('admin')}</Link>
                )}
                <div className="flex items-center space-x-3">
                  <span className="text-sm" data-testid="user-balance">${user.balance.toFixed(2)}</span>
                  <FaUserCircle className="text-2xl" />
                  <button onClick={handleLogout} className="bg-red-500 px-4 py-2 rounded hover:bg-red-600 transition" data-testid="logout-btn">
                    {t('logout')}
                  </button>
                </div>
              </>
            ) : (
              <>
                <Link to="/login" className="hover:text-blue-200 transition" data-testid="nav-login">{t('login')}</Link>
                <Link to="/register" className="bg-white text-blue-600 px-4 py-2 rounded hover:bg-blue-50 transition" data-testid="nav-register">
                  {t('register')}
                </Link>
              </>
            )}
            
            <button onClick={toggleLanguage} className="flex items-center space-x-1 hover:text-blue-200 transition" data-testid="language-toggle">
              <FaGlobe />
              <span>{language === 'en' ? 'AR' : 'EN'}</span>
            </button>
          </div>

          {/* Mobile Menu Button */}
          <div className="md:hidden flex items-center space-x-4">
            <button onClick={toggleLanguage} className="text-2xl" data-testid="mobile-lang-toggle">
              <FaGlobe />
            </button>
            <button onClick={() => setMobileMenuOpen(!mobileMenuOpen)} className="text-2xl" data-testid="mobile-menu-btn">
              {mobileMenuOpen ? <FaTimes /> : <FaBars />}
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        {mobileMenuOpen && (
          <div className="md:hidden pb-4" data-testid="mobile-menu">
            <div className="flex flex-col space-y-3">
              <Link to="/" className="hover:text-blue-200 transition" onClick={() => setMobileMenuOpen(false)} data-testid="mobile-nav-home">{t('home')}</Link>
              <Link to="/services" className="hover:text-blue-200 transition" onClick={() => setMobileMenuOpen(false)} data-testid="mobile-nav-services">{t('services')}</Link>
              
              {user ? (
                <>
                  <Link to="/dashboard" className="hover:text-blue-200 transition" onClick={() => setMobileMenuOpen(false)} data-testid="mobile-nav-dashboard">{t('dashboard')}</Link>
                  <Link to="/orders" className="hover:text-blue-200 transition" onClick={() => setMobileMenuOpen(false)} data-testid="mobile-nav-orders">{t('orders')}</Link>
                  <Link to="/referral" className="hover:text-blue-200 transition" onClick={() => setMobileMenuOpen(false)} data-testid="mobile-nav-referral">{t('referral')}</Link>
                  {user.role === 'admin' && (
                    <Link to="/admin" className="hover:text-blue-200 transition" onClick={() => setMobileMenuOpen(false)} data-testid="mobile-nav-admin">{t('admin')}</Link>
                  )}
                  <span className="text-sm" data-testid="mobile-user-balance">${user.balance.toFixed(2)}</span>
                  <button onClick={() => { handleLogout(); setMobileMenuOpen(false); }} className="bg-red-500 px-4 py-2 rounded hover:bg-red-600 transition text-left" data-testid="mobile-logout-btn">
                    {t('logout')}
                  </button>
                </>
              ) : (
                <>
                  <Link to="/login" className="hover:text-blue-200 transition" onClick={() => setMobileMenuOpen(false)} data-testid="mobile-nav-login">{t('login')}</Link>
                  <Link to="/register" className="bg-white text-blue-600 px-4 py-2 rounded hover:bg-blue-50 transition text-center" onClick={() => setMobileMenuOpen(false)} data-testid="mobile-nav-register">
                    {t('register')}
                  </Link>
                </>
              )}
            </div>
          </div>
        )}
      </div>
    </nav>
  );
};

export default Navbar;