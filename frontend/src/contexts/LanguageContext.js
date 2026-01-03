import React, { createContext, useState, useContext, useEffect } from 'react';

const LanguageContext = createContext();

const translations = {
  en: {
    // Navbar
    home: 'Home',
    services: 'Services',
    orders: 'My Orders',
    referral: 'Referral',
    admin: 'Admin',
    dashboard: 'Dashboard',
    login: 'Login',
    register: 'Register',
    logout: 'Logout',
    platformName: 'Mashhour Media',
    
    // Landing Page
    heroTitle: 'Boost Your Social Media Presence',
    heroSubtitle: 'Get followers, likes, views, and more for all major platforms',
    getStarted: 'Get Started',
    whyChooseUs: 'Why Choose Us',
    fastDelivery: 'Fast Delivery',
    fastDeliveryDesc: 'Get your orders delivered within minutes',
    highQuality: 'High Quality',
    highQualityDesc: 'Premium services from real accounts',
    securePayment: 'Secure Payment',
    securePaymentDesc: 'Multiple payment methods with SSL encryption',
    support247: '24/7 Support',
    support247Desc: 'Our team is always here to help you',
    
    // Auth
    email: 'Email',
    password: 'Password',
    name: 'Full Name',
    referralCode: 'Referral Code (Optional)',
    loginTitle: 'Login to Your Account',
    registerTitle: 'Create New Account',
    dontHaveAccount: "Don't have an account?",
    alreadyHaveAccount: 'Already have an account?',
    
    // Dashboard
    welcome: 'Welcome',
    balance: 'Balance',
    addFunds: 'Add Funds',
    withdraw: 'Withdraw',
    totalOrders: 'Total Orders',
    pendingOrders: 'Pending Orders',
    completedOrders: 'Completed Orders',
    referralEarnings: 'Referral Earnings',
    
    // Services
    servicesTitle: 'Our Services',
    platform: 'Platform',
    allPlatforms: 'All Platforms',
    serviceType: 'Service Type',
    allServices: 'All Services',
    pricePerK: 'Price per 1000',
    minOrder: 'Min Order',
    maxOrder: 'Max Order',
    orderNow: 'Order Now',
    
    // Service Types
    followers: 'Followers',
    likes: 'Likes',
    video_views: 'Video Views',
    live_views: 'Live Views',
    live_clicks: 'Live Clicks',
    comments: 'Comments',
    shares: 'Shares',
    saves: 'Saves',
    subscribers: 'Subscribers',
    retweets: 'Retweets',
    story_views: 'Story Views',
    post_reach: 'Post Reach',
    profile_visits: 'Profile Visits',
    custom_comments: 'Custom Comments',
    poll_votes: 'Poll Votes',
    reactions: 'Reactions',
    
    // Order
    createOrder: 'Create Order',
    quantity: 'Quantity',
    link: 'Link (URL)',
    totalPrice: 'Total Price',
    placeOrder: 'Place Order',
    orderSuccess: 'Order placed successfully!',
    insufficientBalance: 'Insufficient balance',
    
    // Orders List
    myOrders: 'My Orders',
    status: 'Status',
    pending: 'Pending',
    processing: 'Processing',
    completed: 'Completed',
    cancelled: 'Cancelled',
    date: 'Date',
    
    // Referral
    referralTitle: 'Refer & Earn',
    yourReferralCode: 'Your Referral Code',
    copyCode: 'Copy Code',
    copied: 'Copied!',
    referralLink: 'Referral Link',
    referredUsers: 'Referred Users',
    totalEarnings: 'Total Earnings',
    earn10Percent: 'Earn 10% from every deposit made by your referrals',
    
    // Payment
    depositTitle: 'Add Funds to Your Account',
    withdrawalTitle: 'Withdraw Your Earnings',
    amount: 'Amount',
    paymentMethod: 'Payment Method',
    creditCard: 'Credit/Debit Card',
    walletAddress: 'USDT Wallet Address',
    submit: 'Submit',
    
    // Admin
    adminPanel: 'Admin Panel',
    users: 'Users',
    manageOrders: 'Manage Orders',
    manageServices: 'Manage Services',
    transactions: 'Transactions',
    statistics: 'Statistics',
    totalUsers: 'Total Users',
    totalRevenue: 'Total Revenue',
    pendingWithdrawals: 'Pending Withdrawals',
    goToServiceManagement: 'Go to Service Management',
    currentServices: 'Current services',
    servicesAcrossPlatforms: 'services across 6 platforms',
    clickButtonToManage: 'Click the button below to manage all services (add, edit, delete).',
    allOrders: 'All Orders',
    allUsers: 'All Users',
    orderId: 'Order ID',
    user: 'User',
    service: 'Service',
    price: 'Price',
    changeStatus: 'Change Status',
    processing: 'Processing',
    completed: 'Completed',
    cancelled: 'Cancelled',
    joined: 'Joined',
    walletAddress: 'Wallet Address',
    approve: 'Approve',
    reject: 'Reject',
    noPendingWithdrawals: 'No pending withdrawals',
    
    // Manage Services
    addNewService: 'Add New Service',
    filterByPlatform: 'Filter by Platform',
    filterByServiceType: 'Filter by Service Type',
    allTypes: 'All Types',
    nameEn: 'Name (English)',
    nameAr: 'Name (Arabic)',
    descriptionEn: 'Description (English)',
    descriptionAr: 'Description (Arabic)',
    pricePerThousand: 'Price per 1000',
    minQuantity: 'Min Quantity',
    maxQuantity: 'Max Quantity',
    active: 'Active',
    inactive: 'Inactive',
    actions: 'Actions',
    editService: 'Edit Service',
    deleteService: 'Delete Service',
    addService: 'Add Service',
    updateService: 'Update Service',
    createService: 'Create Service',
    areYouSure: 'Are you sure you want to delete this service?',
    serviceCreated: 'Service created successfully!',
    serviceUpdated: 'Service updated successfully!',
    serviceDeleted: 'Service deleted successfully!',
    noServicesFound: 'No services found',
    loadingServices: 'Loading services...',
    loadingOrders: 'Loading orders...',
    loadingUsers: 'Loading users...',
    platformStatistics: 'Platform Statistics',
    withdrawals: 'Withdrawals',
    
    // Common
    loading: 'Loading...',
    error: 'Error',
    success: 'Success',
    cancel: 'Cancel',
    save: 'Save',
    delete: 'Delete',
    edit: 'Edit',
    add: 'Add',
    close: 'Close'
  },
  ar: {
    // Navbar
    home: 'الرئيسية',
    services: 'الخدمات',
    orders: 'طلباتي',
    referral: 'الإحالة',
    admin: 'الإدارة',
    dashboard: 'لوحة التحكم',
    login: 'تسجيل الدخول',
    register: 'إنشاء حساب',
    logout: 'تسجيل الخروج',
    platformName: 'مشهور ميديا',
    
    // Landing Page
    heroTitle: 'عزز وجودك على وسائل التواصل الاجتماعي',
    heroSubtitle: 'احصل على متابعين، لايكات، مشاهدات والمزيد لجميع المنصات الرئيسية',
    getStarted: 'ابدأ الآن',
    whyChooseUs: 'لماذا تختارنا',
    fastDelivery: 'توصيل سريع',
    fastDeliveryDesc: 'احصل على طلباتك خلال دقائق',
    highQuality: 'جودة عالية',
    highQualityDesc: 'خدمات مميزة من حسابات حقيقية',
    securePayment: 'دفع آمن',
    securePaymentDesc: 'طرق دفع متعددة مع تشفير SSL',
    support247: 'دعم 24/7',
    support247Desc: 'فريقنا دائماً هنا لمساعدتك',
    
    // Auth
    email: 'البريد الإلكتروني',
    password: 'كلمة المرور',
    name: 'الاسم الكامل',
    referralCode: 'كود الإحالة (اختياري)',
    loginTitle: 'تسجيل الدخول إلى حسابك',
    registerTitle: 'إنشاء حساب جديد',
    dontHaveAccount: 'ليس لديك حساب؟',
    alreadyHaveAccount: 'لديك حساب بالفعل؟',
    
    // Dashboard
    welcome: 'مرحباً',
    balance: 'الرصيد',
    addFunds: 'إضافة رصيد',
    withdraw: 'سحب',
    totalOrders: 'إجمالي الطلبات',
    pendingOrders: 'طلبات قيد الانتظار',
    completedOrders: 'طلبات مكتملة',
    referralEarnings: 'أرباح الإحالة',
    
    // Services
    servicesTitle: 'خدماتنا',
    platform: 'المنصة',
    allPlatforms: 'كل المنصات',
    serviceType: 'نوع الخدمة',
    allServices: 'كل الخدمات',
    pricePerK: 'السعر لكل 1000',
    minOrder: 'الحد الأدنى',
    maxOrder: 'الحد الأقصى',
    orderNow: 'اطلب الآن',
    
    // Service Types
    followers: 'متابعين',
    likes: 'لايكات',
    video_views: 'مشاهدات فيديو',
    live_views: 'مشاهدات لايف',
    live_clicks: 'نقرات لايف',
    comments: 'تعليقات',
    shares: 'مشاركات',
    saves: 'حفظ',
    subscribers: 'مشتركين',
    retweets: 'إعادة تغريد',
    story_views: 'مشاهدات ستوري',
    post_reach: 'وصول المنشور',
    profile_visits: 'زيارات الملف الشخصي',
    custom_comments: 'تعليقات مخصصة',
    poll_votes: 'أصوات استطلاع',
    reactions: 'تفاعلات',
    
    // Order
    createOrder: 'إنشاء طلب',
    quantity: 'الكمية',
    link: 'الرابط (URL)',
    totalPrice: 'السعر الإجمالي',
    placeOrder: 'تأكيد الطلب',
    orderSuccess: 'تم إنشاء الطلب بنجاح!',
    insufficientBalance: 'رصيد غير كافٍ',
    
    // Orders List
    myOrders: 'طلباتي',
    status: 'الحالة',
    pending: 'قيد الانتظار',
    processing: 'قيد المعالجة',
    completed: 'مكتمل',
    cancelled: 'ملغي',
    date: 'التاريخ',
    
    // Referral
    referralTitle: 'أحل واربح',
    yourReferralCode: 'كود الإحالة الخاص بك',
    copyCode: 'نسخ الكود',
    copied: 'تم النسخ!',
    referralLink: 'رابط الإحالة',
    referredUsers: 'المستخدمون المحالون',
    totalEarnings: 'إجمالي الأرباح',
    earn10Percent: 'اربح 10٪ من كل إيداع يقوم به من أحلته',
    
    // Payment
    depositTitle: 'إضافة رصيد إلى حسابك',
    withdrawalTitle: 'سحب أرباحك',
    amount: 'المبلغ',
    paymentMethod: 'طريقة الدفع',
    creditCard: 'بطاقة ائتمان/خصم',
    walletAddress: 'عنوان محفظة USDT',
    submit: 'إرسال',
    
    // Admin
    adminPanel: 'لوحة الإدارة',
    users: 'المستخدمون',
    manageOrders: 'إدارة الطلبات',
    manageServices: 'إدارة الخدمات',
    transactions: 'المعاملات',
    statistics: 'الإحصائيات',
    totalUsers: 'إجمالي المستخدمين',
    totalRevenue: 'إجمالي الإيرادات',
    pendingWithdrawals: 'طلبات السحب المعلقة',
    goToServiceManagement: 'الذهاب لإدارة الخدمات',
    currentServices: 'الخدمات الحالية',
    servicesAcrossPlatforms: 'خدمة عبر 6 منصات',
    clickButtonToManage: 'اضغط الزر أدناه لإدارة جميع الخدمات (إضافة، تعديل، حذف).',
    allOrders: 'جميع الطلبات',
    allUsers: 'جميع المستخدمين',
    orderId: 'رقم الطلب',
    user: 'المستخدم',
    service: 'الخدمة',
    price: 'السعر',
    changeStatus: 'تغيير الحالة',
    processing: 'قيد المعالجة',
    completed: 'مكتمل',
    cancelled: 'ملغي',
    joined: 'تاريخ الانضمام',
    walletAddress: 'عنوان المحفظة',
    approve: 'موافقة',
    reject: 'رفض',
    noPendingWithdrawals: 'لا توجد طلبات سحب معلقة',
    
    // Manage Services
    addNewService: 'إضافة خدمة جديدة',
    filterByPlatform: 'فلترة حسب المنصة',
    filterByServiceType: 'فلترة حسب نوع الخدمة',
    allTypes: 'جميع الأنواع',
    nameEn: 'الاسم (إنجليزي)',
    nameAr: 'الاسم (عربي)',
    descriptionEn: 'الوصف (إنجليزي)',
    descriptionAr: 'الوصف (عربي)',
    pricePerThousand: 'السعر لكل 1000',
    minQuantity: 'الحد الأدنى',
    maxQuantity: 'الحد الأقصى',
    active: 'نشط',
    inactive: 'غير نشط',
    actions: 'الإجراءات',
    editService: 'تعديل الخدمة',
    deleteService: 'حذف الخدمة',
    addService: 'إضافة خدمة',
    updateService: 'تحديث الخدمة',
    createService: 'إنشاء خدمة',
    areYouSure: 'هل أنت متأكد من حذف هذه الخدمة؟',
    serviceCreated: 'تم إنشاء الخدمة بنجاح!',
    serviceUpdated: 'تم تحديث الخدمة بنجاح!',
    serviceDeleted: 'تم حذف الخدمة بنجاح!',
    noServicesFound: 'لم يتم العثور على خدمات',
    loadingServices: 'جاري تحميل الخدمات...',
    loadingOrders: 'جاري تحميل الطلبات...',
    loadingUsers: 'جاري تحميل المستخدمين...',
    platformStatistics: 'إحصائيات المنصة',
    withdrawals: 'السحوبات',
    
    // Common
    loading: 'جاري التحميل...',
    error: 'خطأ',
    success: 'نجاح',
    cancel: 'إلغاء',
    save: 'حفظ',
    delete: 'حذف',
    edit: 'تعديل',
    add: 'إضافة',
    close: 'إغلاق'
  }
};

export const LanguageProvider = ({ children }) => {
  const [language, setLanguage] = useState(() => {
    return localStorage.getItem('language') || 'en';
  });

  useEffect(() => {
    localStorage.setItem('language', language);
    document.documentElement.lang = language;
    document.documentElement.dir = language === 'ar' ? 'rtl' : 'ltr';
  }, [language]);

  const t = (key) => {
    return translations[language][key] || key;
  };

  const toggleLanguage = () => {
    setLanguage(prev => prev === 'en' ? 'ar' : 'en');
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t, toggleLanguage }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => useContext(LanguageContext);