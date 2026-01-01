# 🚀 SMM Panel - Social Media Marketing Platform

منصة متكاملة لبيع خدمات التواصل الاجتماعي (متابعين، لايكات، مشاهدات، تعليقات، مشاركات) لجميع المنصات الشهيرة.

## ✨ الميزات الرئيسية

### 🌐 دعم متعدد اللغات
- ✅ العربية
- ✅ الإنجليزية
- التبديل السلس بين اللغتين

### 🎯 المنصات المدعومة
- **TikTok** - جميع الخدمات
- **Instagram** - جميع الخدمات
- **YouTube** - جميع الخدمات
- **Facebook** - جميع الخدمات
- **Twitter/X** - جميع الخدمات
- **Snapchat** - جميع الخدمات

### 📦 أنواع الخدمات
1. **Followers** - متابعين
2. **Likes** - لايكات
3. **Video Views** - مشاهدات فيديو
4. **Live Views** - مشاهدات لايف
5. **Live Clicks** - نقرات لايف
6. **Comments** - تعليقات
7. **Shares** - مشاركات

### 💰 نظام الإحالة
- **10% عمولة** من كل إيداع يقوم به المستخدم المُحال
- كود إحالة فريد لكل مستخدم
- رابط إحالة قابل للمشاركة
- تتبع شامل للأرباح والمستخدمين المحالين

### 💳 طرق الدفع
- **Stripe** - بطاقات Visa/Mastercard
- **PayPal** - حسابات PayPal
- **Crypto** - عملات مشفرة (USDT وغيرها)

### 👥 نظام المستخدمين
- تسجيل دخول وإنشاء حساب
- لوحة تحكم للمستخدم
- لوحة تحكم للإدارة
- نظام الرصيد والمحفظة

### 📊 لوحة الإدارة
- عرض إحصائيات المنصة
- إدارة جميع الطلبات
- إدارة المستخدمين
- الموافقة على طلبات السحب (USDT)
- إدارة الخدمات (إضافة، تعديل، حذف)

---

## 🚀 البدء السريع

### 1. تشغيل السيرفرات

```bash
# إعادة تشغيل Backend
sudo supervisorctl restart backend

# إعادة تشغيل Frontend
sudo supervisorctl restart frontend

# إعادة تشغيل الكل
sudo supervisorctl restart all
```

### 2. حساب الأدمن الافتراضي

```
Email: admin@smmpanel.com
Password: admin123
```

⚠️ **مهم:** غيّر كلمة المرور بعد تسجيل الدخول!

---

## ⚙️ إعداد نظام الدفع

يجب إضافة مفاتيح API الخاصة بك في ملف `/app/backend/.env`:

```env
# Stripe
STRIPE_SECRET_KEY="sk_live_YOUR_KEY"
STRIPE_PUBLISHABLE_KEY="pk_live_YOUR_KEY"

# PayPal
PAYPAL_CLIENT_ID="YOUR_CLIENT_ID"
PAYPAL_CLIENT_SECRET="YOUR_SECRET"
PAYPAL_MODE="live"

# Crypto
CRYPTO_API_KEY="YOUR_CRYPTO_API_KEY"
```

### كيفية الحصول على المفاتيح:

**Stripe:** [https://stripe.com/docs/keys](https://stripe.com/docs/keys)
**PayPal:** [https://developer.paypal.com](https://developer.paypal.com)
**Crypto:** [https://nowpayments.io](https://nowpayments.io) أو [https://coingate.com](https://coingate.com)

---

## 📁 الملفات الرئيسية

```
/app/
├── backend/server.py          # Backend API
├── backend/.env               # إعدادات Backend
├── frontend/src/App.js        # Frontend الرئيسي
└── README_FULL.md            # هذا الملف
```

---

**Built with ❤️ using FastAPI + React + MongoDB**
