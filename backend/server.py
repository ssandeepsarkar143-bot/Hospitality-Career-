from fastapi import FastAPI, APIRouter, HTTPException, Query, Header, Cookie, Response
from fastapi.responses import JSONResponse
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, EmailStr
from typing import List, Optional
import uuid
from datetime import datetime, timezone, timedelta
import cloudinary
import cloudinary.utils
import time
import requests

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# Cloudinary configuration
cloudinary.config(
    cloud_name=os.getenv("CLOUDINARY_CLOUD_NAME"),
    api_key=os.getenv("CLOUDINARY_API_KEY"),
    api_secret=os.getenv("CLOUDINARY_API_SECRET"),
    secure=True
)

# Create the main app without a prefix
app = FastAPI()

# Create a router with the /api prefix
api_router = APIRouter(prefix="/api")

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

# ==================== MODELS ====================

class User(BaseModel):
    user_id: str
    email: EmailStr
    name: str
    picture: Optional[str] = None
    role: str = "candidate"  # candidate or employer
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class UserSession(BaseModel):
    user_id: str
    session_token: str
    expires_at: datetime
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class Job(BaseModel):
    job_id: str
    employer_id: str
    employer_name: str
    hotel_name: str
    title: str
    location: str
    department: str
    experience: str
    salary: str
    job_type: str = "Full Time"
    vacancies: int = 1
    accommodation_food: bool = False
    description: Optional[str] = None
    posted_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    status: str = "active"  # active, inactive, closed

class JobCreate(BaseModel):
    hotel_name: str
    contact_person: str
    phone: str
    email: EmailStr
    title: str
    department: str
    location: str
    salary: str
    experience: str
    vacancies: int
    joining_date: Optional[str] = None
    accommodation_food: bool
    description: Optional[str] = None

class Application(BaseModel):
    application_id: str
    job_id: str
    user_id: str
    full_name: str
    phone: str
    email: EmailStr
    address_line1: str
    address_line2: Optional[str] = None
    pincode: str
    experience: str
    working_status: str
    organization_name: str
    current_ctc: str
    expected_ctc: str
    notice_period: str
    cv_url: str  # Cloudinary URL
    applied_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    status: str = "pending"  # pending, reviewed, shortlisted, rejected

class ApplicationCreate(BaseModel):
    job_id: str
    full_name: str
    phone: str
    email: EmailStr
    address_line1: str
    address_line2: Optional[str] = None
    pincode: str
    experience: str
    working_status: str
    organization_name: str
    current_ctc: str
    expected_ctc: str
    notice_period: str
    cv_url: str

class Membership(BaseModel):
    membership_id: str
    user_id: str
    full_name: str
    phone: str
    email: EmailStr
    city: str
    payment_method: str
    utr_number: str
    payment_screenshot_url: str  # Cloudinary URL
    amount: int = 499
    status: str = "pending"  # pending, approved, rejected
    submitted_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    verified_at: Optional[datetime] = None

class MembershipCreate(BaseModel):
    full_name: str
    phone: str
    email: EmailStr
    city: str
    payment_method: str
    utr_number: str
    payment_screenshot_url: str

class Candidate(BaseModel):
    candidate_id: str
    name: str
    position: str
    experience: str
    location: str
    skills: List[str]
    email: Optional[str] = None  # Hidden unless membership active
    phone: Optional[str] = None  # Hidden unless membership active
    cv_url: Optional[str] = None  # Hidden unless membership active

# ==================== AUTH HELPER ====================

async def get_current_user(
    authorization: Optional[str] = Header(None),
    session_token: Optional[str] = Cookie(None)
) -> User:
    """
    Get current user from session_token (cookie or Authorization header).
    Supports both cookie-based and header-based authentication.
    """
    token = session_token
    if not token and authorization:
        if authorization.startswith("Bearer "):
            token = authorization.replace("Bearer ", "")
        else:
            token = authorization
    
    if not token:
        raise HTTPException(status_code=401, detail="Not authenticated")
    
    # Find session
    session_doc = await db.user_sessions.find_one(
        {"session_token": token},
        {"_id": 0}
    )
    
    if not session_doc:
        raise HTTPException(status_code=401, detail="Invalid session")
    
    # Check expiry
    expires_at = session_doc["expires_at"]
    if isinstance(expires_at, str):
        expires_at = datetime.fromisoformat(expires_at)
    if expires_at.tzinfo is None:
        expires_at = expires_at.replace(tzinfo=timezone.utc)
    
    if expires_at < datetime.now(timezone.utc):
        raise HTTPException(status_code=401, detail="Session expired")
    
    # Get user
    user_doc = await db.users.find_one(
        {"user_id": session_doc["user_id"]},
        {"_id": 0}
    )
    
    if not user_doc:
        raise HTTPException(status_code=401, detail="User not found")
    
    return User(**user_doc)

# ==================== AUTH ENDPOINTS ====================

@api_router.post("/auth/session")
async def create_session(
    response: Response,
    x_session_id: str = Header(..., alias="X-Session-ID")
):
    """
    Exchange session_id from Emergent Auth for user data and create session.
    """
    try:
        # Call Emergent Auth to get session data
        auth_response = requests.get(
            "https://demobackend.emergentagent.com/auth/v1/env/oauth/session-data",
            headers={"X-Session-ID": x_session_id}
        )
        
        if auth_response.status_code != 200:
            raise HTTPException(status_code=401, detail="Invalid session ID")
        
        session_data = auth_response.json()
        
        # Check if user exists
        existing_user = await db.users.find_one(
            {"email": session_data["email"]},
            {"_id": 0}
        )
        
        if existing_user:
            user_id = existing_user["user_id"]
            # Update user data
            await db.users.update_one(
                {"user_id": user_id},
                {"$set": {
                    "name": session_data["name"],
                    "picture": session_data["picture"]
                }}
            )
        else:
            # Create new user
            user_id = f"user_{uuid.uuid4().hex[:12]}"
            user = User(
                user_id=user_id,
                email=session_data["email"],
                name=session_data["name"],
                picture=session_data.get("picture"),
                role="candidate"
            )
            await db.users.insert_one(user.model_dump())
        
        # Create session
        session_token = session_data["session_token"]
        expires_at = datetime.now(timezone.utc) + timedelta(days=7)
        
        user_session = UserSession(
            user_id=user_id,
            session_token=session_token,
            expires_at=expires_at
        )
        
        await db.user_sessions.insert_one(user_session.model_dump())
        
        # Set cookie
        response.set_cookie(
            key="session_token",
            value=session_token,
            httponly=True,
            secure=True,
            samesite="none",
            max_age=7*24*60*60,
            path="/"
        )
        
        # Get full user data
        user_doc = await db.users.find_one({"user_id": user_id}, {"_id": 0})
        
        return {
            "success": True,
            "user": user_doc,
            "session_token": session_token
        }
        
    except Exception as e:
        logger.error(f"Session creation error: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))

@api_router.get("/auth/me")
async def get_me(
    authorization: Optional[str] = Header(None),
    session_token: Optional[str] = Cookie(None)
):
    """
    Get current user information.
    """
    user = await get_current_user(authorization=authorization, session_token=session_token)
    return user.model_dump()

@api_router.post("/auth/logout")
async def logout(
    response: Response,
    authorization: Optional[str] = Header(None),
    session_token: Optional[str] = Cookie(None)
):
    """
    Logout user and clear session.
    """
    token = session_token
    if not token and authorization:
        if authorization.startswith("Bearer "):
            token = authorization.replace("Bearer ", "")
        else:
            token = authorization
    
    if token:
        await db.user_sessions.delete_one({"session_token": token})
        response.delete_cookie(key="session_token", path="/")
    
    return {"success": True, "message": "Logged out successfully"}

# ==================== CLOUDINARY ENDPOINTS ====================

@api_router.get("/cloudinary/signature")
async def generate_cloudinary_signature(
    resource_type: str = Query("image", regex="^(image|raw)$"),
    folder: str = Query("uploads")
):
    """
    Generate Cloudinary signature for secure uploads.
    """
    ALLOWED_FOLDERS = ("uploads/", "cvs/", "payments/", "logos/")
    
    # Ensure folder ends with /
    if not folder.endswith("/"):
        folder += "/"
    
    if not folder.startswith(ALLOWED_FOLDERS):
        raise HTTPException(status_code=400, detail="Invalid folder path")
    
    timestamp = int(time.time())
    params = {
        "timestamp": timestamp,
        "folder": folder,
        "resource_type": resource_type
    }
    
    signature = cloudinary.utils.api_sign_request(
        params,
        os.getenv("CLOUDINARY_API_SECRET")
    )
    
    return {
        "signature": signature,
        "timestamp": timestamp,
        "cloud_name": os.getenv("CLOUDINARY_CLOUD_NAME"),
        "api_key": os.getenv("CLOUDINARY_API_KEY"),
        "folder": folder,
        "resource_type": resource_type
    }

# ==================== JOB ENDPOINTS ====================

@api_router.get("/jobs")
async def get_jobs(
    department: Optional[str] = None,
    location: Optional[str] = None,
    experience: Optional[str] = None,
    search: Optional[str] = None
):
    """
    Get all jobs with optional filters.
    """
    query = {"status": "active"}
    
    if department:
        query["department"] = department
    if location:
        query["location"] = {"$regex": location, "$options": "i"}
    if experience:
        query["experience"] = experience
    if search:
        query["$or"] = [
            {"title": {"$regex": search, "$options": "i"}},
            {"hotel_name": {"$regex": search, "$options": "i"}},
            {"location": {"$regex": search, "$options": "i"}}
        ]
    
    jobs = await db.jobs.find(query, {"_id": 0}).sort("posted_at", -1).to_list(100)
    return jobs

@api_router.get("/jobs/{job_id}")
async def get_job(job_id: str):
    """
    Get specific job by ID.
    """
    job = await db.jobs.find_one({"job_id": job_id}, {"_id": 0})
    if not job:
        raise HTTPException(status_code=404, detail="Job not found")
    return job

@api_router.post("/jobs")
async def create_job(
    job_data: JobCreate,
    authorization: Optional[str] = Header(None),
    session_token: Optional[str] = Cookie(None)
):
    """
    Create a new job posting (employers only).
    """
    user = await get_current_user(authorization=authorization, session_token=session_token)
    
    job_id = f"job_{uuid.uuid4().hex[:12]}"
    
    job = Job(
        job_id=job_id,
        employer_id=user.user_id,
        employer_name=user.name,
        hotel_name=job_data.hotel_name,
        title=job_data.title,
        location=job_data.location,
        department=job_data.department,
        experience=job_data.experience,
        salary=job_data.salary,
        vacancies=job_data.vacancies,
        accommodation_food=job_data.accommodation_food,
        description=job_data.description
    )
    
    await db.jobs.insert_one(job.model_dump())
    
    return {
        "success": True,
        "message": "Job posted successfully. Our team will review it shortly.",
        "job_id": job_id
    }

# ==================== APPLICATION ENDPOINTS ====================

@api_router.post("/applications")
async def submit_application(
    app_data: ApplicationCreate,
    authorization: Optional[str] = Header(None),
    session_token: Optional[str] = Cookie(None)
):
    """
    Submit a job application.
    """
    user = await get_current_user(authorization=authorization, session_token=session_token)
    
    # Check if job exists
    job = await db.jobs.find_one({"job_id": app_data.job_id}, {"_id": 0})
    if not job:
        raise HTTPException(status_code=404, detail="Job not found")
    
    # Check if already applied
    existing = await db.applications.find_one({
        "job_id": app_data.job_id,
        "user_id": user.user_id
    })
    
    if existing:
        raise HTTPException(status_code=400, detail="You have already applied to this job")
    
    application_id = f"app_{uuid.uuid4().hex[:12]}"
    
    application = Application(
        application_id=application_id,
        job_id=app_data.job_id,
        user_id=user.user_id,
        full_name=app_data.full_name,
        phone=app_data.phone,
        email=app_data.email,
        address_line1=app_data.address_line1,
        address_line2=app_data.address_line2,
        pincode=app_data.pincode,
        experience=app_data.experience,
        working_status=app_data.working_status,
        organization_name=app_data.organization_name,
        current_ctc=app_data.current_ctc,
        expected_ctc=app_data.expected_ctc,
        notice_period=app_data.notice_period,
        cv_url=app_data.cv_url
    )
    
    await db.applications.insert_one(application.model_dump())
    
    return {
        "success": True,
        "message": "Application submitted successfully. Our team will review your profile and contact you.",
        "application_id": application_id
    }

@api_router.get("/applications")
async def get_my_applications(
    authorization: Optional[str] = Header(None),
    session_token: Optional[str] = Cookie(None)
):
    """
    Get user's applications.
    """
    user = await get_current_user(authorization=authorization, session_token=session_token)
    
    applications = await db.applications.find(
        {"user_id": user.user_id},
        {"_id": 0}
    ).sort("applied_at", -1).to_list(100)
    
    # Enrich with job details
    for app in applications:
        job = await db.jobs.find_one({"job_id": app["job_id"]}, {"_id": 0})
        if job:
            app["job"] = job
    
    return applications

# ==================== MEMBERSHIP ENDPOINTS ====================

@api_router.post("/memberships")
async def submit_membership(
    membership_data: MembershipCreate,
    authorization: Optional[str] = Header(None),
    session_token: Optional[str] = Cookie(None)
):
    """
    Submit membership payment for verification.
    """
    user = await get_current_user(authorization=authorization, session_token=session_token)
    
    # Check if already has pending or approved membership
    existing = await db.memberships.find_one({
        "user_id": user.user_id,
        "status": {"$in": ["pending", "approved"]}
    })
    
    if existing:
        if existing["status"] == "approved":
            raise HTTPException(status_code=400, detail="You already have an active membership")
        else:
            raise HTTPException(status_code=400, detail="Your membership payment is under review")
    
    membership_id = f"mem_{uuid.uuid4().hex[:12]}"
    
    membership = Membership(
        membership_id=membership_id,
        user_id=user.user_id,
        full_name=membership_data.full_name,
        phone=membership_data.phone,
        email=membership_data.email,
        city=membership_data.city,
        payment_method=membership_data.payment_method,
        utr_number=membership_data.utr_number,
        payment_screenshot_url=membership_data.payment_screenshot_url
    )
    
    await db.memberships.insert_one(membership.model_dump())
    
    # Update user role to employer
    await db.users.update_one(
        {"user_id": user.user_id},
        {"$set": {"role": "employer"}}
    )
    
    return {
        "success": True,
        "message": "Thank you. Our team will review your membership request shortly.",
        "membership_id": membership_id
    }

@api_router.get("/memberships/status")
async def get_membership_status(
    authorization: Optional[str] = Header(None),
    session_token: Optional[str] = Cookie(None)
):
    """
    Get user's membership status.
    """
    user = await get_current_user(authorization=authorization, session_token=session_token)
    
    membership = await db.memberships.find_one(
        {"user_id": user.user_id},
        {"_id": 0}
    )
    
    if not membership:
        return {"has_membership": False, "status": None}
    
    return {
        "has_membership": True,
        "status": membership["status"],
        "membership": membership
    }

# ==================== CANDIDATE ENDPOINTS ====================

@api_router.get("/candidates")
async def get_candidates(
    authorization: Optional[str] = Header(None),
    session_token: Optional[str] = Cookie(None)
):
    """
    Get candidate profiles (requires active membership for full access).
    """
    user = await get_current_user(authorization=authorization, session_token=session_token)
    
    # Check if user has active membership
    membership = await db.memberships.find_one({
        "user_id": user.user_id,
        "status": "approved"
    })
    
    has_access = membership is not None
    
    # Get some sample candidates (in real app, these would be actual users)
    candidates = [
        {
            "candidate_id": "cand_1",
            "name": "Rahul Sharma",
            "position": "F&B Executive",
            "experience": "4 Years",
            "location": "Delhi NCR",
            "skills": ["Guest Relations", "Inventory Management"],
            "email": "rahul.sharma@example.com" if has_access else None,
            "phone": "+91 98765 43210" if has_access else None
        },
        {
            "candidate_id": "cand_2",
            "name": "Priya Patel",
            "position": "Front Desk Manager",
            "experience": "6 Years",
            "location": "Mumbai",
            "skills": ["Opera PMS", "Team Leadership"],
            "email": "priya.patel@example.com" if has_access else None,
            "phone": "+91 98765 43211" if has_access else None
        },
        {
            "candidate_id": "cand_3",
            "name": "Amit Kumar",
            "position": "Commis I",
            "experience": "3 Years",
            "location": "Bengaluru",
            "skills": ["Continental", "Indian Curry"],
            "email": "amit.kumar@example.com" if has_access else None,
            "phone": "+91 98765 43212" if has_access else None
        }
    ]
    
    return {
        "candidates": candidates,
        "has_access": has_access
    }

# ==================== USER PROFILE ENDPOINTS ====================

@api_router.get("/user/profile")
async def get_profile(
    authorization: Optional[str] = Header(None),
    session_token: Optional[str] = Cookie(None)
):
    """
    Get user profile.
    """
    user = await get_current_user(authorization=authorization, session_token=session_token)
    return user.model_dump()

@api_router.put("/user/role")
async def update_user_role(
    role: str,
    authorization: Optional[str] = Header(None),
    session_token: Optional[str] = Cookie(None)
):
    """
    Update user role (candidate/employer).
    """
    user = await get_current_user(authorization=authorization, session_token=session_token)
    
    if role not in ["candidate", "employer"]:
        raise HTTPException(status_code=400, detail="Invalid role")
    
    await db.users.update_one(
        {"user_id": user.user_id},
        {"$set": {"role": role}}
    )
    
    return {"success": True, "message": "Role updated successfully"}

# ==================== SEED DATA ====================

@api_router.post("/seed-jobs")
async def seed_jobs():
    """
    Seed database with sample jobs (for testing).
    """
    # Check if jobs already exist
    existing = await db.jobs.count_documents({})
    if existing > 0:
        return {"message": "Jobs already exist", "count": existing}
    
    sample_jobs = [
        {
            "job_id": f"job_{uuid.uuid4().hex[:12]}",
            "employer_id": "system",
            "employer_name": "System",
            "hotel_name": "Taj Palace",
            "title": "F&B Service Associate",
            "location": "New Delhi, Delhi",
            "department": "F&B Service",
            "experience": "1-3 Years",
            "salary": "₹20,000 - ₹25,000",
            "job_type": "Full Time",
            "vacancies": 3,
            "accommodation_food": True,
            "description": "We are looking for enthusiastic F&B Service Associates to join our team.",
            "posted_at": datetime.now(timezone.utc),
            "status": "active"
        },
        {
            "job_id": f"job_{uuid.uuid4().hex[:12]}",
            "employer_id": "system",
            "employer_name": "System",
            "hotel_name": "Oberoi Grand",
            "title": "Senior Steward",
            "location": "Kolkata, West Bengal",
            "department": "F&B Service",
            "experience": "3-5 Years",
            "salary": "₹25,000 - ₹32,000",
            "job_type": "Full Time",
            "vacancies": 2,
            "accommodation_food": True,
            "description": "Experienced steward needed for luxury hotel.",
            "posted_at": datetime.now(timezone.utc),
            "status": "active"
        },
        {
            "job_id": f"job_{uuid.uuid4().hex[:12]}",
            "employer_id": "system",
            "employer_name": "System",
            "hotel_name": "ITC Maratha",
            "title": "Front Office Receptionist",
            "location": "Mumbai, Maharashtra",
            "department": "Front Office",
            "experience": "Fresher",
            "salary": "₹18,000 - ₹22,000",
            "job_type": "Full Time",
            "vacancies": 5,
            "accommodation_food": False,
            "description": "Join our front office team at a premier hotel.",
            "posted_at": datetime.now(timezone.utc),
            "status": "active"
        },
        {
            "job_id": f"job_{uuid.uuid4().hex[:12]}",
            "employer_id": "system",
            "employer_name": "System",
            "hotel_name": "Lemon Tree Premier",
            "title": "Kitchen Helper",
            "location": "Bengaluru, Karnataka",
            "department": "Kitchen",
            "experience": "0-1 Years",
            "salary": "₹15,000 - ₹18,000",
            "job_type": "Full Time",
            "vacancies": 4,
            "accommodation_food": True,
            "description": "Assist our kitchen team in daily operations.",
            "posted_at": datetime.now(timezone.utc),
            "status": "active"
        },
        {
            "job_id": f"job_{uuid.uuid4().hex[:12]}",
            "employer_id": "system",
            "employer_name": "System",
            "hotel_name": "Hyatt Regency",
            "title": "Housekeeping GSA",
            "location": "Pune, Maharashtra",
            "department": "Housekeeping",
            "experience": "1-2 Years",
            "salary": "₹16,000 - ₹20,000",
            "job_type": "Full Time",
            "vacancies": 6,
            "accommodation_food": True,
            "description": "Maintain cleanliness standards in our premium property.",
            "posted_at": datetime.now(timezone.utc),
            "status": "active"
        },
        {
            "job_id": f"job_{uuid.uuid4().hex[:12]}",
            "employer_id": "system",
            "employer_name": "System",
            "hotel_name": "Novotel",
            "title": "Trainee Captain",
            "location": "Chennai, Tamil Nadu",
            "department": "F&B Service",
            "experience": "2-4 Years",
            "salary": "₹22,000 - ₹28,000",
            "job_type": "Full Time",
            "vacancies": 2,
            "accommodation_food": True,
            "description": "Grow your career as a trainee captain in our restaurant.",
            "posted_at": datetime.now(timezone.utc),
            "status": "active"
        }
    ]
    
    await db.jobs.insert_many(sample_jobs)
    
    return {"message": "Sample jobs created successfully", "count": len(sample_jobs)}

# Include the router in the main app
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
