from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List, Optional
from datetime import datetime
import uuid

app = FastAPI(title="Sunset Heights Pet Reporting API", version="1.0.0")

# Disable CORS. Do not remove this for full-stack development.
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Allows all origins
    allow_credentials=True,
    allow_methods=["*"],  # Allows all methods
    allow_headers=["*"],  # Allows all headers
)

pet_reports_db = []

class PetReportCreate(BaseModel):
    pet_name: str
    description: str
    last_known_location: str
    contact_info: Optional[str] = None
    pet_type: Optional[str] = None

class PetReport(BaseModel):
    id: str
    pet_name: str
    description: str
    last_known_location: str
    contact_info: Optional[str] = None
    pet_type: Optional[str] = None
    reported_at: datetime
    status: str = "missing"

@app.get("/healthz")
async def healthz():
    return {"status": "ok"}

@app.post("/api/pets/report", response_model=PetReport)
async def create_pet_report(report: PetReportCreate):
    """Submit a new lost pet report"""
    pet_report = PetReport(
        id=str(uuid.uuid4()),
        pet_name=report.pet_name,
        description=report.description,
        last_known_location=report.last_known_location,
        contact_info=report.contact_info,
        pet_type=report.pet_type,
        reported_at=datetime.now(),
        status="missing"
    )
    
    pet_reports_db.append(pet_report.dict())
    return pet_report

@app.get("/api/pets/reports", response_model=List[PetReport])
async def get_pet_reports():
    """Get all pet reports"""
    return [PetReport(**report) for report in pet_reports_db]

@app.get("/api/pets/reports/{report_id}", response_model=PetReport)
async def get_pet_report(report_id: str):
    """Get a specific pet report by ID"""
    for report in pet_reports_db:
        if report["id"] == report_id:
            return PetReport(**report)
    raise HTTPException(status_code=404, detail="Pet report not found")

@app.put("/api/pets/reports/{report_id}/status")
async def update_pet_status(report_id: str, status: str):
    """Update the status of a pet report (e.g., 'found', 'missing')"""
    for report in pet_reports_db:
        if report["id"] == report_id:
            report["status"] = status
            return {"message": f"Pet report status updated to {status}"}
    raise HTTPException(status_code=404, detail="Pet report not found")
