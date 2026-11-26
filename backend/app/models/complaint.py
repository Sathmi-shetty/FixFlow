from sqlalchemy import Column, Integer, String, DateTime, ForeignKey, Text
from sqlalchemy.orm import relationship
from datetime import datetime
from app.core.database import Base

class Complaint(Base):
    __tablename__ = "complaints"

    id = Column(Integer, primary_key=True, index=True)
    complaint_id = Column(String, unique=True, index=True)  # e.g. FF-001
    title = Column(String, nullable=False)
    description = Column(Text, nullable=False)
    category = Column(String, nullable=False)  # Plumbing | Electrical | HVAC | Carpentry | Cleaning | IT | Security | Other
    location = Column(String, nullable=False)
    priority = Column(String, default="Medium")  # Low | Medium | High | Critical
    status = Column(String, default="Submitted")  # Submitted | Assigned | In Progress | Resolved | Closed
    
    customer_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    technician_id = Column(Integer, ForeignKey("users.id"), nullable=True)
    
    resolution_notes = Column(Text, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    # Relationships
    customer = relationship("User", back_populates="complaints", foreign_keys=[customer_id])
    technician = relationship("User", back_populates="assigned_complaints", foreign_keys=[technician_id])
    updates = relationship("ComplaintUpdate", back_populates="complaint", cascade="all, delete-orphan")


class ComplaintUpdate(Base):
    __tablename__ = "complaint_updates"

    id = Column(Integer, primary_key=True, index=True)
    complaint_id = Column(Integer, ForeignKey("complaints.id"), nullable=False)
    author_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    note = Column(Text, nullable=False)
    status_changed_to = Column(String, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)

    complaint = relationship("Complaint", back_populates="updates")
    author = relationship("User", back_populates="complaint_updates")
