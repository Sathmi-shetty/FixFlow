from pydantic import BaseModel
from typing import Optional, List
from datetime import datetime

class ComplaintCreate(BaseModel):
    title: str
    description: str
    category: str
    location: str
    priority: Optional[str] = "Medium"

class ComplaintUpdate(BaseModel):
    priority: Optional[str] = None
    status: Optional[str] = None
    technician_id: Optional[int] = None
    resolution_notes: Optional[str] = None

class ComplaintNoteCreate(BaseModel):
    note: str
    status_changed_to: Optional[str] = None

class ComplaintUpdateOut(BaseModel):
    id: int
    note: str
    status_changed_to: Optional[str]
    created_at: datetime
    author_name: str

    class Config:
        from_attributes = True

class ComplaintOut(BaseModel):
    id: int
    complaint_id: str
    title: str
    description: str
    category: str
    location: str
    priority: str
    status: str
    customer_id: int
    customer_name: str
    customer_email: str
    technician_id: Optional[int]
    technician_name: Optional[str]
    technician_phone: Optional[str]
    resolution_notes: Optional[str]
    created_at: datetime
    updated_at: datetime
    updates: List[ComplaintUpdateOut] = []

    class Config:
        from_attributes = True
