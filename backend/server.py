from fastapi import FastAPI, APIRouter, Depends, HTTPException, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, EmailStr, ConfigDict
from typing import List, Optional
import uuid
from datetime import datetime, timezone, timedelta
from passlib.context import CryptContext
from jose import JWTError, jwt
import random
import string

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# Security
pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")
SECRET_KEY = os.environ.get('JWT_SECRET_KEY', 'your-secret-key-change-this-in-production')
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 30 * 24 * 60  # 30 days

security = HTTPBearer()

# Create the main app without a prefix
app = FastAPI()

# Create a router with the /api prefix
api_router = APIRouter(prefix="/api")


# ==================== MODELS ====================

class UserCreate(BaseModel):
    email: EmailStr
    password: str
    name: str
    referred_by: Optional[str] = None

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class User(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    email: str
    name: str
    balance: float = 0.0  # رصيد الشراء (لا يُسحب)
    referral_balance: float = 0.0  # رصيد الإحالة (قابل للسحب)
    referral_code: str = Field(default_factory=lambda: ''.join(random.choices(string.ascii_uppercase + string.digits, k=8)))
    referred_by: Optional[str] = None
    role: str = "user"  # user or admin
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class Service(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    platform: str  # tiktok, instagram, youtube, facebook, twitter, snapchat
    service_type: str  # followers, likes, video_views, live_views, live_clicks, comments, shares
    name_en: str
    name_ar: str
    description_en: str
    description_ar: str
    price: float  # price per 1000
    min_quantity: int
    max_quantity: int
    duration: Optional[str] = None  # "15min", "30min", "1hour", "2hours", "3hours"
    quality: Optional[str] = None  # "basic", "standard", "premium"
    active: bool = True
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class ServiceCreate(BaseModel):
    platform: str
    service_type: str
    name_en: str
    name_ar: str
    description_en: str
    description_ar: str
    price: float
    min_quantity: int
    max_quantity: int
    duration: Optional[str] = None
    quality: Optional[str] = None
    active: bool = True

class Order(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    user_id: str
    service_id: str
    quantity: int
    total_price: float
    link: str  # URL of the video/post/profile
    status: str = "pending"  # pending, processing, completed, cancelled
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    completed_at: Optional[datetime] = None

class OrderCreate(BaseModel):
    service_id: str
    quantity: int
    link: str

class Transaction(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    user_id: str
    type: str  # deposit, withdrawal, order, referral
    amount: float
    method: Optional[str] = None  # stripe, paypal, crypto
    status: str = "pending"  # pending, completed, failed
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class DepositRequest(BaseModel):
    amount: float
    method: str  # stripe, paypal, crypto

class WithdrawalRequest(BaseModel):
    amount: float
    wallet_address: str  # USDT address

class ReferralEarning(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    referrer_id: str
    referred_id: str
    amount: float
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))


# ==================== HELPER FUNCTIONS ====================

def verify_password(plain_password, hashed_password):
    return pwd_context.verify(plain_password, hashed_password)

def get_password_hash(password):
    return pwd_context.hash(password)

def create_access_token(data: dict):
    to_encode = data.copy()
    expire = datetime.now(timezone.utc) + timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    to_encode.update({"exp": expire})
    encoded_jwt = jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)
    return encoded_jwt

async def get_current_user(credentials: HTTPAuthorizationCredentials = Depends(security)):
    try:
        token = credentials.credentials
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        user_id: str = payload.get("sub")
        if user_id is None:
            raise HTTPException(status_code=401, detail="Invalid authentication credentials")
    except JWTError:
        raise HTTPException(status_code=401, detail="Invalid authentication credentials")
    
    user = await db.users.find_one({"id": user_id}, {"_id": 0})
    if user is None:
        raise HTTPException(status_code=401, detail="User not found")
    return User(**user)

async def get_current_admin(current_user: User = Depends(get_current_user)):
    if current_user.role != "admin":
        raise HTTPException(status_code=403, detail="Admin access required")
    return current_user


# ==================== AUTH ROUTES ====================

@api_router.post("/auth/register")
async def register(user_data: UserCreate):
    # Check if user exists
    existing_user = await db.users.find_one({"email": user_data.email})
    if existing_user:
        raise HTTPException(status_code=400, detail="Email already registered")
    
    # Check referral code if provided
    if user_data.referred_by:
        referrer = await db.users.find_one({"referral_code": user_data.referred_by})
        if not referrer:
            raise HTTPException(status_code=400, detail="Invalid referral code")
    
    # Create user
    hashed_password = get_password_hash(user_data.password)
    user = User(
        email=user_data.email,
        name=user_data.name,
        referred_by=user_data.referred_by
    )
    
    user_dict = user.model_dump()
    user_dict['password'] = hashed_password
    user_dict['created_at'] = user_dict['created_at'].isoformat()
    
    await db.users.insert_one(user_dict)
    
    # Create access token
    access_token = create_access_token(data={"sub": user.id})
    
    return {
        "access_token": access_token,
        "token_type": "bearer",
        "user": user.model_dump()
    }

@api_router.post("/auth/login")
async def login(user_data: UserLogin):
    user = await db.users.find_one({"email": user_data.email}, {"_id": 0})
    if not user or not verify_password(user_data.password, user['password']):
        raise HTTPException(status_code=401, detail="Incorrect email or password")
    
    access_token = create_access_token(data={"sub": user['id']})
    
    user_obj = User(**user)
    return {
        "access_token": access_token,
        "token_type": "bearer",
        "user": user_obj.model_dump()
    }

@api_router.get("/auth/me", response_model=User)
async def get_me(current_user: User = Depends(get_current_user)):
    return current_user


# ==================== SERVICES ROUTES ====================

@api_router.get("/services", response_model=List[Service])
async def get_services(platform: Optional[str] = None, service_type: Optional[str] = None):
    query = {"active": True}
    if platform:
        query["platform"] = platform
    if service_type:
        query["service_type"] = service_type
    
    services = await db.services.find(query, {"_id": 0}).to_list(1000)
    for service in services:
        if isinstance(service.get('created_at'), str):
            service['created_at'] = datetime.fromisoformat(service['created_at'])
    return services

@api_router.post("/services", response_model=Service)
async def create_service(service_data: ServiceCreate, current_user: User = Depends(get_current_admin)):
    service = Service(**service_data.model_dump())
    service_dict = service.model_dump()
    service_dict['created_at'] = service_dict['created_at'].isoformat()
    await db.services.insert_one(service_dict)
    return service

@api_router.put("/services/{service_id}", response_model=Service)
async def update_service(service_id: str, service_data: ServiceCreate, current_user: User = Depends(get_current_admin)):
    update_dict = service_data.model_dump()
    await db.services.update_one({"id": service_id}, {"$set": update_dict})
    updated_service = await db.services.find_one({"id": service_id}, {"_id": 0})
    if isinstance(updated_service.get('created_at'), str):
        updated_service['created_at'] = datetime.fromisoformat(updated_service['created_at'])
    return Service(**updated_service)

@api_router.delete("/services/{service_id}")
async def delete_service(service_id: str, current_user: User = Depends(get_current_admin)):
    await db.services.delete_one({"id": service_id})
    return {"message": "Service deleted"}


# ==================== ORDERS ROUTES ====================

@api_router.post("/orders", response_model=Order)
async def create_order(order_data: OrderCreate, current_user: User = Depends(get_current_user)):
    # Get service
    service = await db.services.find_one({"id": order_data.service_id}, {"_id": 0})
    if not service or not service.get('active'):
        raise HTTPException(status_code=404, detail="Service not found")
    
    # Validate quantity
    if order_data.quantity < service['min_quantity'] or order_data.quantity > service['max_quantity']:
        raise HTTPException(status_code=400, detail=f"Quantity must be between {service['min_quantity']} and {service['max_quantity']}")
    
    # Calculate total price
    total_price = (order_data.quantity / 1000) * service['price']
    
    # Check balance
    if current_user.balance < total_price:
        raise HTTPException(status_code=400, detail="Insufficient balance")
    
    # Create order
    order = Order(
        user_id=current_user.id,
        service_id=order_data.service_id,
        quantity=order_data.quantity,
        total_price=total_price,
        link=order_data.link
    )
    
    order_dict = order.model_dump()
    order_dict['created_at'] = order_dict['created_at'].isoformat()
    await db.orders.insert_one(order_dict)
    
    # Deduct balance
    await db.users.update_one(
        {"id": current_user.id},
        {"$inc": {"balance": -total_price}}
    )
    
    # Create transaction
    transaction = Transaction(
        user_id=current_user.id,
        type="order",
        amount=-total_price,
        status="completed"
    )
    transaction_dict = transaction.model_dump()
    transaction_dict['created_at'] = transaction_dict['created_at'].isoformat()
    await db.transactions.insert_one(transaction_dict)
    
    return order

@api_router.get("/orders", response_model=List[Order])
async def get_orders(current_user: User = Depends(get_current_user)):
    orders = await db.orders.find({"user_id": current_user.id}, {"_id": 0}).to_list(1000)
    for order in orders:
        if isinstance(order.get('created_at'), str):
            order['created_at'] = datetime.fromisoformat(order['created_at'])
        if order.get('completed_at') and isinstance(order['completed_at'], str):
            order['completed_at'] = datetime.fromisoformat(order['completed_at'])
    return orders

@api_router.get("/admin/orders", response_model=List[Order])
async def get_all_orders(current_user: User = Depends(get_current_admin)):
    orders = await db.orders.find({}, {"_id": 0}).to_list(1000)
    for order in orders:
        if isinstance(order.get('created_at'), str):
            order['created_at'] = datetime.fromisoformat(order['created_at'])
        if order.get('completed_at') and isinstance(order['completed_at'], str):
            order['completed_at'] = datetime.fromisoformat(order['completed_at'])
    return orders

@api_router.put("/admin/orders/{order_id}/status")
async def update_order_status(order_id: str, status: str, current_user: User = Depends(get_current_admin)):
    update_data = {"status": status}
    if status == "completed":
        update_data["completed_at"] = datetime.now(timezone.utc).isoformat()
    
    await db.orders.update_one({"id": order_id}, {"$set": update_data})
    return {"message": "Order status updated"}


# ==================== PAYMENT ROUTES ====================

@api_router.post("/payment/deposit")
async def create_deposit(deposit_data: DepositRequest, current_user: User = Depends(get_current_user)):
    # التحقق من الحد الأدنى
    if deposit_data.amount < 10:
        raise HTTPException(status_code=400, detail="Minimum deposit is $10")
    
    # Create transaction
    transaction = Transaction(
        user_id=current_user.id,
        type="deposit",
        amount=deposit_data.amount,
        method=deposit_data.method,
        status="pending"
    )
    
    transaction_dict = transaction.model_dump()
    transaction_dict['created_at'] = transaction_dict['created_at'].isoformat()
    await db.transactions.insert_one(transaction_dict)
    
    # Here you would integrate with actual payment gateways
    # For now, return payment info
    return {
        "transaction_id": transaction.id,
        "amount": deposit_data.amount,
        "method": deposit_data.method,
        "status": "pending",
        "message": "Payment gateway integration pending. Add your API keys in .env file."
    }

@api_router.post("/payment/withdrawal")
async def create_withdrawal(withdrawal_data: WithdrawalRequest, current_user: User = Depends(get_current_user)):
    # التحقق من رصيد الإحالة فقط
    if current_user.referral_balance < withdrawal_data.amount:
        raise HTTPException(status_code=400, detail="Insufficient referral balance")
    
    # الحد الأدنى للسحب
    if withdrawal_data.amount < 5:
        raise HTTPException(status_code=400, detail="Minimum withdrawal is $5")
    
    # Create transaction
    transaction = Transaction(
        user_id=current_user.id,
        type="withdrawal",
        amount=-withdrawal_data.amount,
        method="usdt",
        status="pending"
    )
    
    transaction_dict = transaction.model_dump()
    transaction_dict['created_at'] = transaction_dict['created_at'].isoformat()
    transaction_dict['wallet_address'] = withdrawal_data.wallet_address
    await db.transactions.insert_one(transaction_dict)
    
    # خصم من رصيد الإحالة
    await db.users.update_one(
        {"id": current_user.id},
        {"$inc": {"referral_balance": -withdrawal_data.amount}}
    )
    
    return {
        "message": "Withdrawal request submitted",
        "transaction_id": transaction.id
    }

@api_router.get("/transactions", response_model=List[Transaction])
async def get_transactions(current_user: User = Depends(get_current_user)):
    transactions = await db.transactions.find({"user_id": current_user.id}, {"_id": 0}).to_list(1000)
    for transaction in transactions:
        if isinstance(transaction.get('created_at'), str):
            transaction['created_at'] = datetime.fromisoformat(transaction['created_at'])
    return transactions


# ==================== REFERRAL ROUTES ====================

@api_router.get("/referral/stats")
async def get_referral_stats(current_user: User = Depends(get_current_user)):
    # Get referred users count
    referred_count = await db.users.count_documents({"referred_by": current_user.referral_code})
    
    # Get total earnings
    earnings = await db.referral_earnings.find({"referrer_id": current_user.id}, {"_id": 0}).to_list(1000)
    total_earnings = sum([e['amount'] for e in earnings])
    
    # Get referred users
    referred_users = await db.users.find(
        {"referred_by": current_user.referral_code},
        {"_id": 0, "id": 1, "name": 1, "email": 1, "created_at": 1}
    ).to_list(1000)
    
    return {
        "referral_code": current_user.referral_code,
        "referred_count": referred_count,
        "total_earnings": total_earnings,
        "referred_users": referred_users
    }


# ==================== ADMIN ROUTES ====================

@api_router.get("/admin/users")
async def get_all_users(current_user: User = Depends(get_current_admin)):
    users = await db.users.find({}, {"_id": 0, "password": 0}).to_list(1000)
    for user in users:
        if isinstance(user.get('created_at'), str):
            user['created_at'] = datetime.fromisoformat(user['created_at'])
    return users

@api_router.get("/admin/stats")
async def get_admin_stats(current_user: User = Depends(get_current_admin)):
    total_users = await db.users.count_documents({})
    total_orders = await db.orders.count_documents({})
    total_revenue = await db.transactions.aggregate([
        {"$match": {"type": "order", "status": "completed"}},
        {"$group": {"_id": None, "total": {"$sum": "$amount"}}}
    ]).to_list(1)
    
    pending_withdrawals = await db.transactions.find(
        {"type": "withdrawal", "status": "pending"},
        {"_id": 0}
    ).to_list(1000)
    
    return {
        "total_users": total_users,
        "total_orders": total_orders,
        "total_revenue": abs(total_revenue[0]['total']) if total_revenue else 0,
        "pending_withdrawals": pending_withdrawals
    }

@api_router.put("/admin/transactions/{transaction_id}/status")
async def update_transaction_status(transaction_id: str, status: str, current_user: User = Depends(get_current_admin)):
    transaction = await db.transactions.find_one({"id": transaction_id})
    if not transaction:
        raise HTTPException(status_code=404, detail="Transaction not found")
    
    # Update transaction
    await db.transactions.update_one({"id": transaction_id}, {"$set": {"status": status}})
    
    # If deposit is approved, add balance
    if transaction['type'] == "deposit" and status == "completed":
        await db.users.update_one(
            {"id": transaction['user_id']},
            {"$inc": {"balance": transaction['amount']}}
        )
        
        # Check for referral
        user = await db.users.find_one({"id": transaction['user_id']})
        if user and user.get('referred_by'):
            referrer = await db.users.find_one({"referral_code": user['referred_by']})
            if referrer:
                referral_amount = transaction['amount'] * 0.10  # 10%
                
                # Add referral earning
                await db.users.update_one(
                    {"id": referrer['id']},
                    {"$inc": {"balance": referral_amount}}
                )
                
                # Record referral earning
                earning = ReferralEarning(
                    referrer_id=referrer['id'],
                    referred_id=user['id'],
                    amount=referral_amount
                )
                earning_dict = earning.model_dump()
                earning_dict['created_at'] = earning_dict['created_at'].isoformat()
                await db.referral_earnings.insert_one(earning_dict)
                
                # Create transaction for referral
                ref_transaction = Transaction(
                    user_id=referrer['id'],
                    type="referral",
                    amount=referral_amount,
                    status="completed"
                )
                ref_transaction_dict = ref_transaction.model_dump()
                ref_transaction_dict['created_at'] = ref_transaction_dict['created_at'].isoformat()
                await db.transactions.insert_one(ref_transaction_dict)
    
    return {"message": "Transaction status updated"}


# Include the router in the main app
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
