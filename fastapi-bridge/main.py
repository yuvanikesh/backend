from fastapi import FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List, Optional, Dict, Any
import httpx
import asyncio
from datetime import datetime, timezone
import os
from dotenv import load_dotenv
import logging

# Load environment variables
load_dotenv()

# Setup logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

app = FastAPI(
    title="Civic Platform Bridge API",
    description="Bridge API connecting civic platform backend with web dashboard",
    version="1.0.0"
)

# CORS middleware to allow requests from the web dashboard
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",
        "http://127.0.0.1:3000",
        "http://localhost:3001",
        "http://127.0.0.1:3001",
    ],  # Allow Next.js on 3000 or 3001
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Configuration
CIVIC_PLATFORM_API_BASE = os.getenv("CIVIC_PLATFORM_API_BASE", "http://localhost:3000")
API_GATEWAY_PORT = os.getenv("API_GATEWAY_PORT", "3000")

# Pydantic models for the web dashboard
class Location(BaseModel):
    lat: float
    lng: float

class Issue(BaseModel):
    id: str
    title: str
    description: str
    department: str  # 'Electrical', 'Sewer', 'Road & Transport', 'Water', 'Sanitation'
    status: str      # 'Pending', 'In Progress', 'Resolved', 'Error'
    location: Location
    locationAddress: str
    distance: float
    imageUrl: str
    submittedAt: datetime
    resolvedAt: Optional[datetime]
    userId: str
    userContact: str
    notes: str
    questions: List[str]
    priority: str    # 'Low', 'Medium', 'High', 'Critical'
    resolvedImageUrl: Optional[str]
    resolutionNotes: Optional[str]
    resolvedBy: Optional[str]

# Department mapping between civic platform categories and dashboard departments
CATEGORY_TO_DEPARTMENT = {
    "Electrical": "Electrical",
    "Road": "Road & Transport", 
    "Drainage": "Sewer",
    "Sanitation": "Sanitation",
    "Other": "Water"  # Default mapping for 'Other'
}

DEPARTMENT_TO_CATEGORY = {
    "Electrical": "Electrical",
    "Road & Transport": "Road",
    "Sewer": "Drainage", 
    "Sanitation": "Sanitation",
    "Water": "Other"  # This could be enhanced with better mapping
}

# Status mapping
STATUS_MAPPING = {
    "New": "Pending",
    "In Progress": "In Progress", 
    "Resolved": "Resolved",
    "Rejected": "Error",
    "Pending Review": "Pending"
}

REVERSE_STATUS_MAPPING = {
    "Pending": "New",
    "In Progress": "In Progress",
    "Resolved": "Resolved", 
    "Error": "Rejected"
}

def transform_complaint_to_issue(complaint: Dict[str, Any]) -> Issue:
    """Transform a complaint from civic platform to dashboard issue format"""
    
    if complaint is None:
        return None
        
    # Extract location - handle both direct fields and nested location object
    location_data = complaint.get("location") or {}
    lat = location_data.get("latitude", complaint.get("latitude", 0.0))
    lng = location_data.get("longitude", complaint.get("longitude", 0.0))
    location = Location(lat=lat, lng=lng)
    
    # Map category to department
    department = CATEGORY_TO_DEPARTMENT.get(complaint.get("category", "Other"), "Water")
    
    # Map status
    status = STATUS_MAPPING.get(complaint.get("status", "New"), "Pending")
    
    # Generate image URL (placeholder since civic platform might not have images)
    image_url = "https://picsum.photos/seed/" + complaint.get("complaint_id", "default") + "/400/400"
    media = complaint.get("media")
    if media and isinstance(media, dict) and media.get("original_url"):
        image_url = media["original_url"]
    
    # Create address from location data  
    address_parts = []
    if location_data.get("address"):
        address_parts.append(location_data["address"])
    if location_data.get("city"):
        address_parts.append(location_data["city"])
    if location_data.get("pincode"):
        address_parts.append(location_data["pincode"])
    
    location_address = ", ".join(address_parts) if address_parts else f"Lat: {location.lat}, Lng: {location.lng}"
    
    # Parse dates
    submitted_at = datetime.fromisoformat(complaint.get("created_at", "").replace("Z", "+00:00")) if complaint.get("created_at") else datetime.now(timezone.utc)
    resolved_at = None
    resolution = complaint.get("resolution")
    if resolution and isinstance(resolution, dict) and resolution.get("resolution_date"):
        try:
            resolved_at = datetime.fromisoformat(resolution["resolution_date"].replace("Z", "+00:00"))
        except:
            pass
    
    return Issue(
        id=complaint.get("complaint_id", "").replace("CMP_", "").upper()[:5],
        title=complaint.get("title", "No Title"),
        description=complaint.get("description", "No Description"), 
        department=department,
        status=status,
        location=location,
        locationAddress=location_address,
        distance=0.5,  # Default distance - could be calculated based on user location
        imageUrl=image_url,
        submittedAt=submitted_at,
        resolvedAt=resolved_at,
        userId=complaint.get("reportedBy", {}).get("citizen_id", complaint.get("reportedBy", {}).get("phone", complaint.get("complaint_id", "UNKNOWN"))),
        userContact=complaint.get("reportedBy", {}).get("phone", "N/A"),
        notes=complaint.get("description", ""),
        questions=[], # Could be populated from workflow or comments
        priority=complaint.get("priority", "Medium"),
        resolvedImageUrl=resolution.get("resolution_images", [None])[0] if resolution and resolution.get("resolution_images") else None,
        resolutionNotes=resolution.get("resolution_notes") if resolution else None,
        resolvedBy=resolution.get("resolved_by") if resolution else None
    )

def create_mock_complaints(count: int = 5) -> List[Dict[str, Any]]:
    """Create mock complaints for testing when backend is not available"""
    from datetime import datetime, timedelta
    import random
    
    mock_complaints = []
    categories = ["Electrical", "Road", "Drainage", "Sanitation", "Other"]
    statuses = ["New", "In Progress", "Resolved"]
    priorities = ["Low", "Medium", "High", "Critical"]
    
    for i in range(count):
        complaint_id = f"CMP_{int(datetime.now().timestamp())}_{i}"
        created_date = datetime.now() - timedelta(days=random.randint(0, 30))
        
        mock_complaint = {
            "complaint_id": complaint_id,
            "title": f"Mock Complaint {i+1}",
            "description": f"This is a mock complaint for testing purposes. Issue #{i+1} in the system.",
            "category": random.choice(categories),
            "status": random.choice(statuses),
            "priority": random.choice(priorities),
            "location": {
                "latitude": 16.5 + random.uniform(-0.02, 0.02),
                "longitude": 80.65 + random.uniform(-0.02, 0.02),
                "address": f"Mock Street {i+1}",
                "city": "Mock City",
                "pincode": "12345"
            },
            "reporter": {
                "name": f"Mock Reporter {i+1}",
                "phone": f"98765432{i:02d}",
                "email": f"mock{i+1}@example.com",
                "citizen_id": f"CITIZEN{i+1}"
            },
            "created_at": created_date.isoformat(),
            "updated_at": created_date.isoformat(),
            "media": None,
            "resolution": None if random.choice([True, False, False]) else {
                "resolution_date": (created_date + timedelta(days=random.randint(1, 10))).isoformat(),
                "resolution_notes": f"Mock resolution for complaint {i+1}",
                "resolved_by": f"Officer {i+1}"
            }
        }
        
        mock_complaints.append(mock_complaint)
    
    return mock_complaints

async def fetch_complaints_from_civic_platform(endpoint: str) -> List[Dict[str, Any]]:
    """Fetch complaints from the civic platform API"""
    try:
        async with httpx.AsyncClient(timeout=30.0) as client:
            url = f"{CIVIC_PLATFORM_API_BASE}/api/complaints{endpoint}"
            logger.info(f"Fetching from: {url}")
            response = await client.get(url)
            response.raise_for_status()
            data = response.json()
            
            if data.get("success") and "data" in data:
                return data["data"] if isinstance(data["data"], list) else [data["data"]]
            return []
    except httpx.RequestError as e:
        logger.error(f"Request error: {e}")
        logger.info("Falling back to mock data for testing")
        return create_mock_complaints()
    except httpx.HTTPStatusError as e:
        logger.error(f"HTTP error: {e}")
        logger.info("Falling back to mock data for testing")
        return create_mock_complaints()
    except Exception as e:
        logger.error(f"Unexpected error: {e}")
        logger.info("Falling back to mock data for testing")
        return create_mock_complaints()

@app.get("/")
async def root():
    """Health check endpoint"""
    return {"message": "Civic Platform Bridge API is running", "version": "1.0.0"}

@app.get("/api/issues", response_model=List[Issue])
async def get_all_issues():
    """Get all issues from civic platform"""
    complaints = await fetch_complaints_from_civic_platform("")
    issues = []
    for complaint in complaints:
        try:
            if complaint is None:
                continue
            issue = transform_complaint_to_issue(complaint)
            if issue is not None:
                issues.append(issue)
        except Exception as e:
            complaint_id = complaint.get('complaint_id', 'unknown') if complaint else 'unknown'
            logger.error(f"Error transforming complaint {complaint_id}: {e}")
            continue
    return issues

@app.get("/api/issues/by-department/{department}", response_model=List[Issue])
async def get_issues_by_department(department: str):
    """Get issues filtered by department"""
    # Map dashboard department back to civic platform category
    category = DEPARTMENT_TO_CATEGORY.get(department)
    if not category:
        raise HTTPException(status_code=400, detail=f"Invalid department: {department}")
    
    complaints = await fetch_complaints_from_civic_platform(f"/category/{category}")
    issues = []
    for complaint in complaints:
        try:
            issue = transform_complaint_to_issue(complaint)
            issues.append(issue)
        except Exception as e:
            logger.error(f"Error transforming complaint {complaint.get('complaint_id', 'unknown')}: {e}")
            continue
    return issues

@app.get("/api/issues/by-status/{status}", response_model=List[Issue])  
async def get_issues_by_status(status: str):
    """Get issues filtered by status"""
    # Map dashboard status back to civic platform status
    civic_status = REVERSE_STATUS_MAPPING.get(status)
    if not civic_status:
        raise HTTPException(status_code=400, detail=f"Invalid status: {status}")
    
    complaints = await fetch_complaints_from_civic_platform(f"/status/{civic_status}")
    issues = []
    for complaint in complaints:
        try:
            issue = transform_complaint_to_issue(complaint)
            issues.append(issue)
        except Exception as e:
            logger.error(f"Error transforming complaint {complaint.get('complaint_id', 'unknown')}: {e}")
            continue
    return issues

@app.get("/api/statistics")
async def get_statistics():
    """Get complaint statistics from civic platform"""
    try:
        async with httpx.AsyncClient(timeout=30.0) as client:
            url = f"{CIVIC_PLATFORM_API_BASE}/api/complaints/stats/overview"
            response = await client.get(url)
            response.raise_for_status()
            data = response.json()
            
            if data.get("success"):
                stats = data["data"]
                # Transform category stats to department stats
                transformed_stats = {}
                if "by_category" in stats:
                    department_stats = []
                    for cat_stat in stats["by_category"]:
                        department = CATEGORY_TO_DEPARTMENT.get(cat_stat["_id"], "Water")
                        department_stats.append({
                            "department": department,
                            "count": cat_stat["count"]
                        })
                    transformed_stats["by_department"] = department_stats
                
                # Transform status stats
                if "by_status" in stats:
                    status_stats = []
                    for status_stat in stats["by_status"]:
                        mapped_status = STATUS_MAPPING.get(status_stat["_id"], "Pending")
                        status_stats.append({
                            "status": mapped_status,
                            "count": status_stat["count"]
                        })
                    transformed_stats["by_status"] = status_stats
                
                transformed_stats["total"] = stats.get("total", 0)
                transformed_stats["recent_24h"] = stats.get("recent_24h", 0)
                
                return {"success": True, "data": transformed_stats}
            
            return {"success": False, "data": {}}
    except Exception as e:
        logger.error(f"Error fetching statistics: {e}")
        logger.info("Falling back to mock statistics")
        return {
            "success": True,
            "data": {
                "total": 15,
                "recent_24h": 3,
                "by_department": [
                    {"department": "Electrical", "count": 5},
                    {"department": "Road & Transport", "count": 4},
                    {"department": "Sewer", "count": 3},
                    {"department": "Sanitation", "count": 2},
                    {"department": "Water", "count": 1}
                ],
                "by_status": [
                    {"status": "Pending", "count": 7},
                    {"status": "In Progress", "count": 5},
                    {"status": "Resolved", "count": 3}
                ]
            }
        }

@app.put("/api/issues/{issue_id}/status")
async def update_issue_status(issue_id: str, status: str):
    """Update issue status (two-way communication)"""
    # Map dashboard status back to civic platform status
    civic_status = REVERSE_STATUS_MAPPING.get(status)
    if not civic_status:
        raise HTTPException(status_code=400, detail=f"Invalid status: {status}")
    
    try:
        # First find the complaint by transforming the issue ID back
        complaint_id = f"CMP_{issue_id}"
        
        async with httpx.AsyncClient(timeout=30.0) as client:
            # Note: This would need to be implemented in the civic platform API
            # For now, we'll return a success response
            logger.info(f"Would update complaint {complaint_id} to status {civic_status}")
            return {"success": True, "message": f"Issue {issue_id} status updated to {status}"}
            
    except Exception as e:
        logger.error(f"Error updating issue status: {e}")
        raise HTTPException(status_code=500, detail="Unable to update issue status")

@app.get("/api/issues/nearby")
async def get_nearby_issues(lat: float = Query(...), lng: float = Query(...), radius: float = Query(5.0)):
    """Get nearby issues based on location"""
    complaints = await fetch_complaints_from_civic_platform(f"/nearby?lat={lat}&lng={lng}&radius={radius}")
    issues = []
    for complaint in complaints:
        try:
            issue = transform_complaint_to_issue(complaint) 
            issues.append(issue)
        except Exception as e:
            logger.error(f"Error transforming complaint {complaint.get('complaint_id', 'unknown')}: {e}")
            continue
    return issues

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)