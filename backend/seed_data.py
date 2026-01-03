import asyncio
from motor.motor_asyncio import AsyncIOMotorClient
from passlib.context import CryptContext
import os
from dotenv import load_dotenv
from pathlib import Path
import uuid
from datetime import datetime, timezone
import random
import string

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

async def seed_database():
    # Connect to MongoDB
    mongo_url = os.environ['MONGO_URL']
    client = AsyncIOMotorClient(mongo_url)
    db = client[os.environ['DB_NAME']]
    
    print("🌱 Seeding database...")
    
    # Create admin user
    admin_exists = await db.users.find_one({"email": "admin@smmpanel.com"})
    if not admin_exists:
        admin_user = {
            "id": str(uuid.uuid4()),
            "email": "admin@smmpanel.com",
            "password": pwd_context.hash("admin123"),
            "name": "Admin",
            "balance": 0.0,
            "referral_code": ''.join(random.choices(string.ascii_uppercase + string.digits, k=8)),
            "referred_by": None,
            "role": "admin",
            "created_at": datetime.now(timezone.utc).isoformat()
        }
        await db.users.insert_one(admin_user)
        print("✅ Admin user created: admin@smmpanel.com / admin123")
    else:
        print("ℹ️  Admin user already exists")
    
    # Create services
    platforms = ["tiktok", "instagram", "youtube", "facebook", "twitter", "snapchat"]
    
    # خدمات عادية (بدون مدة)
    regular_services = [
        ("followers", "Followers", "متابعين"),
        ("likes", "Likes", "لايكات"),
        ("video_views", "Video Views", "مشاهدات فيديو"),
        ("comments", "Comments", "تعليقات"),
        ("shares", "Shares", "مشاركات"),
        ("saves", "Saves", "حفظ"),
        ("subscribers", "Subscribers", "مشتركين"),
        ("retweets", "Retweets", "إعادة تغريد"),
        ("story_views", "Story Views", "مشاهدات ستوري"),
        ("post_reach", "Post Reach", "وصول المنشور"),
        ("profile_visits", "Profile Visits", "زيارات الملف الشخصي"),
        ("custom_comments", "Custom Comments", "تعليقات مخصصة"),
        ("poll_votes", "Poll Votes", "أصوات استطلاع"),
        ("reactions", "Reactions", "تفاعلات")
    ]
    
    # خدمات اللايف (مع مدد مختلفة)
    live_services = [
        ("live_views", "Live Views", "مشاهدات لايف"),
        ("live_clicks", "Live Clicks", "نقرات لايف")
    ]
    
    # المدد المتاحة للايف
    durations = [
        ("15min", "15 Minutes", "15 دقيقة"),
        ("30min", "30 Minutes", "30 دقيقة"),
        ("1hour", "1 Hour", "ساعة واحدة"),
        ("2hours", "2 Hours", "ساعتان"),
        ("3hours", "3 Hours", "3 ساعات")
    ]
    
    services_count = await db.services.count_documents({})
    if services_count == 0:
        services = []
        
        # إنشاء الخدمات العادية
        for platform in platforms:
            platform_name = platform.capitalize()
            for service_type, name_en, name_ar in regular_services:
                service = {
                    "id": str(uuid.uuid4()),
                    "platform": platform,
                    "service_type": service_type,
                    "name_en": f"{platform_name} {name_en}",
                    "name_ar": f"{name_ar} {platform_name}",
                    "description_en": f"Get high quality {name_en.lower()} for your {platform_name} account",
                    "description_ar": f"احصل على {name_ar} عالية الجودة لحسابك على {platform_name}",
                    "price": round(random.uniform(1.0, 10.0), 2),
                    "min_quantity": 100,
                    "max_quantity": 100000,
                    "duration": None,
                    "active": True,
                    "created_at": datetime.now(timezone.utc).isoformat()
                }
                services.append(service)
        
        # إنشاء خدمات اللايف مع مدد مختلفة
        for platform in platforms:
            platform_name = platform.capitalize()
            for service_type, name_en, name_ar in live_services:
                for duration_key, duration_en, duration_ar in durations:
                    service = {
                        "id": str(uuid.uuid4()),
                        "platform": platform,
                        "service_type": service_type,
                        "name_en": f"{platform_name} {name_en} - {duration_en}",
                        "name_ar": f"{name_ar} {platform_name} - {duration_ar}",
                        "description_en": f"Get {name_en.lower()} for {duration_en} on your {platform_name} live stream",
                        "description_ar": f"احصل على {name_ar} لمدة {duration_ar} على بثك المباشر على {platform_name}",
                        "price": round(random.uniform(2.0, 15.0), 2),
                        "min_quantity": 50,
                        "max_quantity": 50000,
                        "duration": duration_key,
                        "active": True,
                        "created_at": datetime.now(timezone.utc).isoformat()
                    }
                    services.append(service)
        
        await db.services.insert_many(services)
        print(f"✅ Created {len(services)} services")
    else:
        print(f"ℹ️  {services_count} services already exist")
    
    print("✨ Database seeding completed!")
    client.close()

if __name__ == "__main__":
    asyncio.run(seed_database())
