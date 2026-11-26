from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from typing import List, Optional
from datetime import datetime
from app.core.database import get_db
from app.core.security import get_current_user, require_role
from app.models.user import User
from app.models.complaint import Complaint, ComplaintUpdate as ComplaintUpdateModel
from app.schemas.complaint import ComplaintCreate, ComplaintUpdate, ComplaintOut, ComplaintNoteCreate, ComplaintUpdateOut

router = APIRouter(prefix="/api/complaints", tags=["complaints"])

VALID_STATUSES = ["Submitted", "Assigned", "In Progress", "Resolved", "Closed"]
VALID_PRIORITIES = ["Low", "Medium", "High", "Critical"]

def build_complaint_out(c: Complaint) -> dict:
    updates = []
    for u in sorted(c.updates, key=lambda x: x.created_at):
        updates.append({
            "id": u.id,
            "note": u.note,
            "status_changed_to": u.status_changed_to,
            "created_at": u.created_at,
            "author_name": u.author.full_name if u.author else "System",
        })
    return {
        "id": c.id,
        "complaint_id": c.complaint_id,
        "title": c.title,
        "description": c.description,
        "category": c.category,
        "location": c.location,
        "priority": c.priority,
        "status": c.status,
        "customer_id": c.customer_id,
        "customer_name": c.customer.full_name if c.customer else "",
        "customer_email": c.customer.email if c.customer else "",
        "technician_id": c.technician_id,
        "technician_name": c.technician.full_name if c.technician else None,
        "technician_phone": c.technician.phone if c.technician else None,
        "resolution_notes": c.resolution_notes,
        "created_at": c.created_at,
        "updated_at": c.updated_at,
        "updates": updates,
    }

# ─── Customer: Submit complaint ─────────────────────────────────────────────
@router.post("/", response_model=ComplaintOut, status_code=201)
def create_complaint(
    data: ComplaintCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    count = db.query(Complaint).count()
    complaint_id = f"FF-{count + 1:04d}"
    complaint = Complaint(
        complaint_id=complaint_id,
        title=data.title,
        description=data.description,
        category=data.category,
        location=data.location,
        priority=data.priority or "Medium",
        status="Submitted",
        customer_id=current_user.id,
        created_at=datetime.utcnow(),
        updated_at=datetime.utcnow(),
    )
    db.add(complaint)
    db.commit()
    db.refresh(complaint)
    # Initial activity log
    log = ComplaintUpdateModel(
        complaint_id=complaint.id,
        author_id=current_user.id,
        note="Complaint submitted.",
        status_changed_to="Submitted",
    )
    db.add(log)
    db.commit()
    db.refresh(complaint)
    return build_complaint_out(complaint)

# ─── List complaints (role-filtered) ────────────────────────────────────────
@router.get("/", response_model=List[ComplaintOut])
def list_complaints(
    status: Optional[str] = Query(None),
    category: Optional[str] = Query(None),
    priority: Optional[str] = Query(None),
    search: Optional[str] = Query(None),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    q = db.query(Complaint)
    if current_user.role == "customer":
        q = q.filter(Complaint.customer_id == current_user.id)
    elif current_user.role == "technician":
        q = q.filter(Complaint.technician_id == current_user.id)
    # admin sees all
    if status:
        q = q.filter(Complaint.status == status)
    if category:
        q = q.filter(Complaint.category == category)
    if priority:
        q = q.filter(Complaint.priority == priority)
    if search:
        q = q.filter(
            Complaint.title.ilike(f"%{search}%") |
            Complaint.complaint_id.ilike(f"%{search}%") |
            Complaint.location.ilike(f"%{search}%")
        )
    complaints = q.order_by(Complaint.created_at.desc()).all()
    return [build_complaint_out(c) for c in complaints]

# ─── Get single complaint ────────────────────────────────────────────────────
@router.get("/{complaint_id}", response_model=ComplaintOut)
def get_complaint(
    complaint_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    c = db.query(Complaint).filter(Complaint.id == complaint_id).first()
    if not c:
        raise HTTPException(status_code=404, detail="Complaint not found")
    if current_user.role == "customer" and c.customer_id != current_user.id:
        raise HTTPException(status_code=403, detail="Access denied")
    if current_user.role == "technician" and c.technician_id != current_user.id:
        raise HTTPException(status_code=403, detail="Access denied")
    return build_complaint_out(c)

# ─── Admin: Update complaint (assign, priority, status) ─────────────────────
@router.patch("/{complaint_id}", response_model=ComplaintOut)
def update_complaint(
    complaint_id: int,
    data: ComplaintUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role("admin")),
):
    c = db.query(Complaint).filter(Complaint.id == complaint_id).first()
    if not c:
        raise HTTPException(status_code=404, detail="Complaint not found")
    
    notes = []
    old_status = c.status

    if data.priority and data.priority in VALID_PRIORITIES:
        c.priority = data.priority
        notes.append(f"Priority changed to {data.priority}.")
    
    if data.technician_id is not None:
        tech = db.query(User).filter(User.id == data.technician_id, User.role == "technician").first()
        if not tech:
            raise HTTPException(status_code=400, detail="Invalid technician")
        c.technician_id = data.technician_id
        if c.status == "Submitted":
            c.status = "Assigned"
        notes.append(f"Assigned to {tech.full_name}.")

    if data.status and data.status in VALID_STATUSES:
        c.status = data.status
        notes.append(f"Status changed to {data.status}.")

    if data.resolution_notes is not None:
        c.resolution_notes = data.resolution_notes

    c.updated_at = datetime.utcnow()
    db.commit()

    if notes:
        log = ComplaintUpdateModel(
            complaint_id=c.id,
            author_id=current_user.id,
            note=" ".join(notes),
            status_changed_to=c.status if c.status != old_status else None,
        )
        db.add(log)
        db.commit()

    db.refresh(c)
    return build_complaint_out(c)

# ─── Technician: Add note / update status ───────────────────────────────────
@router.post("/{complaint_id}/notes", response_model=ComplaintOut)
def add_note(
    complaint_id: int,
    data: ComplaintNoteCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    c = db.query(Complaint).filter(Complaint.id == complaint_id).first()
    if not c:
        raise HTTPException(status_code=404, detail="Complaint not found")
    
    if current_user.role == "technician":
        if c.technician_id != current_user.id:
            raise HTTPException(status_code=403, detail="Not assigned to you")
        allowed_transitions = {
            "Assigned": ["In Progress"],
            "In Progress": ["Resolved"],
        }
        if data.status_changed_to:
            allowed = allowed_transitions.get(c.status, [])
            if data.status_changed_to not in allowed:
                raise HTTPException(status_code=400, detail=f"Invalid transition from {c.status}")
            c.status = data.status_changed_to
    elif current_user.role == "customer":
        if c.customer_id != current_user.id:
            raise HTTPException(status_code=403, detail="Access denied")
        data.status_changed_to = None  # customers can't change status
    # admin can do anything

    log = ComplaintUpdateModel(
        complaint_id=c.id,
        author_id=current_user.id,
        note=data.note,
        status_changed_to=data.status_changed_to,
    )
    db.add(log)
    c.updated_at = datetime.utcnow()
    db.commit()
    db.refresh(c)
    return build_complaint_out(c)
