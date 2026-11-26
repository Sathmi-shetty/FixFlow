from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from sqlalchemy import func, extract, case
from typing import List
from app.core.database import get_db
from app.core.security import require_role
from app.models.user import User
from app.models.complaint import Complaint

router = APIRouter(prefix="/api/analytics", tags=["analytics"])

@router.get("/summary")
def get_summary(
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role("admin")),
):
    total = db.query(Complaint).count()
    pending = db.query(Complaint).filter(Complaint.status == "Submitted").count()
    assigned = db.query(Complaint).filter(Complaint.status == "Assigned").count()
    in_progress = db.query(Complaint).filter(Complaint.status == "In Progress").count()
    resolved = db.query(Complaint).filter(Complaint.status == "Resolved").count()
    closed = db.query(Complaint).filter(Complaint.status == "Closed").count()
    return {
        "total": total,
        "pending": pending,
        "assigned": assigned,
        "in_progress": in_progress,
        "resolved": resolved,
        "closed": closed,
    }

@router.get("/by-category")
def by_category(
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role("admin")),
):
    rows = db.query(Complaint.category, func.count(Complaint.id)).group_by(Complaint.category).all()
    return [{"category": r[0], "count": r[1]} for r in rows]

@router.get("/by-priority")
def by_priority(
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role("admin")),
):
    rows = db.query(Complaint.priority, func.count(Complaint.id)).group_by(Complaint.priority).all()
    return [{"priority": r[0], "count": r[1]} for r in rows]

@router.get("/by-status")
def by_status(
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role("admin")),
):
    rows = db.query(Complaint.status, func.count(Complaint.id)).group_by(Complaint.status).all()
    return [{"status": r[0], "count": r[1]} for r in rows]

@router.get("/monthly-trend")
def monthly_trend(
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role("admin")),
):
    rows = db.query(
        func.strftime('%Y-%m', Complaint.created_at).label("month"),
        func.count(Complaint.id).label("count")
    ).group_by("month").order_by("month").all()
    return [{"month": r[0], "count": r[1]} for r in rows]

@router.get("/technician-workload")
def technician_workload(
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role("admin")),
):
    rows = db.query(
        User.full_name,
        func.count(Complaint.id).label("total"),
        func.sum(
            case(
                (Complaint.status == "In Progress", 1),
                else_=0
            )
        ).label("in_progress"),
        func.sum(
            case(
                (Complaint.status == "Resolved", 1),
                else_=0
            )
        ).label("resolved"),
    ).join(
        Complaint,
        Complaint.technician_id == User.id,
        isouter=True
    ).filter(
        User.role == "technician"
    ).group_by(User.id).all()

    return [
        {
            "technician": r[0],
            "total": r[1] or 0,
            "in_progress": r[2] or 0,
            "resolved": r[3] or 0,
        }
        for r in rows
    ]