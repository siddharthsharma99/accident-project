from fastapi import FastAPI, APIRouter, HTTPException, Depends
from fastapi import Body
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from typing import List, Optional
from datetime import datetime, timezone
import asyncio

from models import (
    User, UserCreate, UserLogin, Token,
    EmergencyContact, EmergencyContactCreate,
    AccidentEvent, AccidentEventCreate,
    Alert, AlertCreate
)
from auth import hash_password, verify_password, create_access_token, get_current_user
from lstm_model import predictor
from ai_reasoning import ai_reasoning
from email_service import send_emergency_alert_email

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

app = FastAPI()
api_router = APIRouter(prefix="/api")

logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@api_router.get("/")
async def root():
    return {"message": "EmergentGuard API - AI Accident Detection System"}

@api_router.post("/auth/login", response_model=Token)
async def login(credentials: UserLogin):
    user_doc = await db.users.find_one({"email": credentials.email}, {"_id": 0})
    
    if not user_doc:
        raise HTTPException(status_code=401, detail="Invalid credentials")

    if not verify_password(credentials.password, user_doc["password_hash"]):
        raise HTTPException(status_code=401, detail="Invalid credentials")

    if isinstance(user_doc["created_at"], str):
        user_doc["created_at"] = datetime.fromisoformat(user_doc["created_at"])

    user_doc.pop("password_hash")

    user = User(**user_doc)

    token = create_access_token({
        "user_id": user.id,
        "email": user.email,
        "role": user.role
    })

    return Token(token=token, user=user)
@api_router.post("/auth/login", response_model=Token)
async def login(credentials: UserLogin):
    user_doc = await db.users.find_one({"email": credentials.email}, {"_id": 0})
    if not user_doc:
        raise HTTPException(status_code=401, detail="Invalid credentials")
    
    if not verify_password(credentials.password, user_doc['password_hash']):
        raise HTTPException(status_code=401, detail="Invalid credentials")
    
    if isinstance(user_doc['created_at'], str):
        user_doc['created_at'] = datetime.fromisoformat(user_doc['created_at'])
    
    user_doc.pop('password_hash')
    user = User(**user_doc)
    
    token = create_access_token({"user_id": user.id, "email": user.email, "role": user.role})
    return Token(token=token, user=user)

@api_router.get("/auth/me", response_model=User)
async def get_me(current_user: dict = Depends(get_current_user)):
    user_doc = await db.users.find_one({"id": current_user['user_id']}, {"_id": 0})
    if not user_doc:
        raise HTTPException(status_code=404, detail="User not found")
    
    if isinstance(user_doc['created_at'], str):
        user_doc['created_at'] = datetime.fromisoformat(user_doc['created_at'])
    
    user_doc.pop('password_hash', None)
    return User(**user_doc)

@api_router.post("/contacts", response_model=EmergencyContact)
async def create_contact(contact: EmergencyContactCreate, current_user: dict = Depends(get_current_user)):
    contact_dict = contact.model_dump()
    contact_obj = EmergencyContact(user_id=current_user['user_id'], **contact_dict)
    
    doc = contact_obj.model_dump()
    doc['created_at'] = doc['created_at'].isoformat()
    
    await db.emergency_contacts.insert_one(doc)
    return contact_obj

@api_router.get("/contacts", response_model=List[EmergencyContact])
async def get_contacts(current_user: dict = Depends(get_current_user)):
    contacts = await db.emergency_contacts.find(
        {"user_id": current_user['user_id']}, 
        {"_id": 0}
    ).to_list(100)
    
    for contact in contacts:
        if isinstance(contact['created_at'], str):
            contact['created_at'] = datetime.fromisoformat(contact['created_at'])
    
    return contacts

@api_router.delete("/contacts/{contact_id}")
async def delete_contact(contact_id: str, current_user: dict = Depends(get_current_user)):
    result = await db.emergency_contacts.delete_one({
        "id": contact_id,
        "user_id": current_user['user_id']
    })
    
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Contact not found")
    
    return {"message": "Contact deleted successfully"}

@api_router.post("/accidents/detect", response_model=AccidentEvent)
async def detect_accident(accident_data: AccidentEventCreate, current_user: dict = Depends(get_current_user)):
    try:
        ts_data = accident_data.time_series_data
        
        lstm_prediction = predictor.predict_severity(
            ts_data.speed,
            ts_data.acceleration,
            ts_data.impact
        )
        
        ai_analysis = await ai_reasoning.analyze_accident(
            lstm_prediction,
            accident_data.location,
            ts_data.model_dump()
        )
        
        accident = AccidentEvent(
            user_id=current_user['user_id'],
            location=accident_data.location,
            time_series_data=ts_data.model_dump(),
            severity=lstm_prediction['severity'],
            ai_reasoning=ai_analysis['ai_reasoning'],
            status="processed"
        )
        
        doc = accident.model_dump()
        doc['created_at'] = doc['created_at'].isoformat()
        await db.accidents.insert_one(doc)
        
        if ai_analysis['should_send_alert']:
            contacts = await db.emergency_contacts.find(
                {"user_id": current_user['user_id']},
                {"_id": 0}
            ).to_list(100)
            
            user_doc = await db.users.find_one({"id": current_user['user_id']}, {"_id": 0})
            
            recipients = [c['email'] for c in contacts]
            
            alert_message = f"""EMERGENCY ALERT

User: {user_doc.get('name', 'Unknown')}
Severity: {lstm_prediction['severity']}
Confidence: {lstm_prediction['confidence']:.2%}

Location: Latitude {accident_data.location.get('lat')}, Longitude {accident_data.location.get('lng')}

AI Analysis:
{ai_analysis['ai_reasoning'][:500]}

Please take immediate action."""
            
            alert = Alert(
                accident_id=accident.id,
                recipients=recipients,
                message=alert_message,
                severity=lstm_prediction['severity']
            )
            
            alert_doc = alert.model_dump()
            alert_doc['created_at'] = alert_doc['created_at'].isoformat()
            await db.alerts.insert_one(alert_doc)
            
            asyncio.create_task(send_alerts_async(recipients, alert_message, lstm_prediction['severity'], alert.id))
        
        return accident
        
    except Exception as e:
        logger.error(f"Accident detection error: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Detection failed: {str(e)}")

async def send_alerts_async(recipients: List[str], message: str, severity: str, alert_id: str):
    """Background task to send alerts"""
    delivery_status = {}
    
    for recipient in recipients:
        result = await send_emergency_alert_email(
            recipient,
            f"EMERGENCY ALERT - {severity} Accident Detected",
            message,
            severity
        )
        delivery_status[recipient] = result
    
    await db.alerts.update_one(
        {"id": alert_id},
        {"$set": {"delivery_status": delivery_status}}
    )

@api_router.get("/accidents", response_model=List[AccidentEvent])
async def get_accidents(
    severity: Optional[str] = None,
    current_user: dict = Depends(get_current_user)
):
    query = {}
    
    if current_user['role'] != 'admin':
        query['user_id'] = current_user['user_id']
    
    if severity:
        query['severity'] = severity
    
    accidents = await db.accidents.find(query, {"_id": 0}).sort("created_at", -1).to_list(100)
    
    for acc in accidents:
        if isinstance(acc['created_at'], str):
            acc['created_at'] = datetime.fromisoformat(acc['created_at'])
    
    return accidents

@api_router.get("/accidents/{accident_id}", response_model=AccidentEvent)
async def get_accident(accident_id: str, current_user: dict = Depends(get_current_user)):
    accident = await db.accidents.find_one({"id": accident_id}, {"_id": 0})
    
    if not accident:
        raise HTTPException(status_code=404, detail="Accident not found")
    
    if current_user['role'] != 'admin' and accident['user_id'] != current_user['user_id']:
        raise HTTPException(status_code=403, detail="Access denied")
    
    if isinstance(accident['created_at'], str):
        accident['created_at'] = datetime.fromisoformat(accident['created_at'])
    
    return AccidentEvent(**accident)

@api_router.get("/alerts", response_model=List[Alert])
async def get_alerts(current_user: dict = Depends(get_current_user)):
    if current_user['role'] == 'admin':
        alerts = await db.alerts.find({}, {"_id": 0}).sort("created_at", -1).to_list(100)
    else:
        user_accidents = await db.accidents.find(
            {"user_id": current_user['user_id']},
            {"_id": 0, "id": 1}
        ).to_list(1000)
        
        accident_ids = [acc['id'] for acc in user_accidents]
        alerts = await db.alerts.find(
            {"accident_id": {"$in": accident_ids}},
            {"_id": 0}
        ).sort("created_at", -1).to_list(100)
    
    for alert in alerts:
        if isinstance(alert['created_at'], str):
            alert['created_at'] = datetime.fromisoformat(alert['created_at'])
    
    return alerts

@api_router.get("/dashboard/stats")
async def get_dashboard_stats(current_user: dict = Depends(get_current_user)):
    if current_user['role'] == 'admin':
        total_accidents = await db.accidents.count_documents({})
        critical = await db.accidents.count_documents({"severity": "Critical"})
        serious = await db.accidents.count_documents({"severity": "Serious"})
        minor = await db.accidents.count_documents({"severity": "Minor"})
        total_alerts = await db.alerts.count_documents({})
    else:
        query = {"user_id": current_user['user_id']}
        total_accidents = await db.accidents.count_documents(query)
        critical = await db.accidents.count_documents({**query, "severity": "Critical"})
        serious = await db.accidents.count_documents({**query, "severity": "Serious"})
        minor = await db.accidents.count_documents({**query, "severity": "Minor"})
        
        user_accident_ids = [
            acc['id'] for acc in await db.accidents.find(query, {"_id": 0, "id": 1}).to_list(1000)
        ]
        total_alerts = await db.alerts.count_documents({"accident_id": {"$in": user_accident_ids}})
    
    return {
        "total_accidents": total_accidents,
        "critical": critical,
        "serious": serious,
        "minor": minor,
        "total_alerts": total_alerts
    }

app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()

@app.on_event("startup")
async def startup_event():
    logger.info("Starting EmergentGuard API...")
    try:
        predictor.load_model()
        logger.info("LSTM model initialized successfully")
    except Exception as e:
        logger.error(f"Error initializing LSTM model: {str(e)}")
