"""
FixFlow – Database Seeder
Run: python seed.py
Creates demo accounts and realistic sample complaints.
"""
import sys
import os
sys.path.insert(0, os.path.dirname(__file__))

from datetime import datetime, timedelta
import random
from app.core.database import SessionLocal, Base, engine
from app.core.security import hash_password
from app.models.user import User
from app.models.complaint import Complaint, ComplaintUpdate

Base.metadata.create_all(bind=engine)
db = SessionLocal()

DEMO_PASSWORD = "Demo@1234"

def seed():
    # Clear existing data
    db.query(ComplaintUpdate).delete()
    db.query(Complaint).delete()
    db.query(User).delete()
    db.commit()

    # ── Admin ──────────────────────────────────────────────────────────────────
    admin = User(
        full_name="Alex Morgan",
        email="admin@fixflow.com",
        hashed_password=hash_password(DEMO_PASSWORD),
        role="admin",
        phone="+1-555-0100",
        department="Facility Management",
    )

    # ── Technicians ────────────────────────────────────────────────────────────
    technicians = [
        User(full_name="James Wilson",    email="technician@fixflow.com",    hashed_password=hash_password(DEMO_PASSWORD), role="technician", phone="+1-555-0201", department="Electrical"),
        User(full_name="Maria Gonzalez",  email="maria@fixflow.com",          hashed_password=hash_password(DEMO_PASSWORD), role="technician", phone="+1-555-0202", department="Plumbing"),
        User(full_name="David Chen",      email="david@fixflow.com",          hashed_password=hash_password(DEMO_PASSWORD), role="technician", phone="+1-555-0203", department="HVAC"),
        User(full_name="Sarah Johnson",   email="sarah@fixflow.com",          hashed_password=hash_password(DEMO_PASSWORD), role="technician", phone="+1-555-0204", department="IT Support"),
    ]

    # ── Customers ──────────────────────────────────────────────────────────────
    customers = [
        User(full_name="Emily Davis",    email="customer@fixflow.com",  hashed_password=hash_password(DEMO_PASSWORD), role="customer", phone="+1-555-0301", department="HR"),
        User(full_name="Michael Brown",  email="michael@fixflow.com",   hashed_password=hash_password(DEMO_PASSWORD), role="customer", phone="+1-555-0302", department="Finance"),
        User(full_name="Jessica Lee",    email="jessica@fixflow.com",   hashed_password=hash_password(DEMO_PASSWORD), role="customer", phone="+1-555-0303", department="Marketing"),
        User(full_name="Robert Taylor",  email="robert@fixflow.com",    hashed_password=hash_password(DEMO_PASSWORD), role="customer", phone="+1-555-0304", department="Operations"),
        User(full_name="Ashley Martinez",email="ashley@fixflow.com",   hashed_password=hash_password(DEMO_PASSWORD), role="customer", phone="+1-555-0305", department="IT"),
    ]

    db.add(admin)
    for t in technicians: db.add(t)
    for c in customers:   db.add(c)
    db.commit()
    for t in technicians: db.refresh(t)
    for c in customers:   db.refresh(c)
    db.refresh(admin)

    # ── Complaint data ─────────────────────────────────────────────────────────
    CATEGORIES = ["Plumbing", "Electrical", "HVAC", "Carpentry", "Cleaning", "IT Support", "Security", "Other"]
    LOCATIONS   = ["Floor 1 - Room 101", "Floor 2 - Conference Room A", "Floor 3 - Lab", "Basement - Parking",
                   "Rooftop", "Floor 4 - Server Room", "Main Lobby", "Cafeteria", "Floor 2 - Restroom"]
    PRIORITIES  = ["Low", "Medium", "High", "Critical"]
    STATUSES    = ["Submitted", "Assigned", "In Progress", "Resolved", "Closed"]

    sample_complaints = [
        ("Leaking Pipe Under Sink",          "Water dripping constantly from the pipe joint under the kitchen sink. Floor is getting wet.",       "Plumbing",   "Cafeteria",               "High",     "Resolved"),
        ("Power Outlet Not Working",         "Three outlets in the finance room are completely dead. Computers cannot be plugged in.",             "Electrical", "Floor 2 - Conference Room A","High",  "In Progress"),
        ("AC Unit Making Loud Noise",        "The air conditioning unit on floor 3 is making a rattling noise and blowing warm air.",             "HVAC",       "Floor 3 - Lab",            "Medium",   "Assigned"),
        ("Broken Door Lock",                 "The lock mechanism on the server room door is broken. Security risk as the door cannot be locked.", "Carpentry",  "Floor 4 - Server Room",    "Critical", "Resolved"),
        ("Internet Connectivity Down",       "No internet access in the entire fourth floor since morning. VPN also not working.",                 "IT Support", "Floor 4 - Server Room",    "Critical", "Closed"),
        ("Ceiling Light Flickering",         "The ceiling lights in conference room B keep flickering. It is distracting during meetings.",       "Electrical", "Floor 2 - Conference Room A","Medium", "In Progress"),
        ("Restroom Flush Not Working",       "The toilet flush on floor 2 restroom is broken. It needs immediate attention.",                     "Plumbing",   "Floor 2 - Restroom",       "High",     "Submitted"),
        ("Broken Window Blinds",             "Window blinds in room 101 are stuck and cannot be adjusted. Sunlight is causing glare on screens.", "Carpentry",  "Floor 1 - Room 101",       "Low",      "Submitted"),
        ("Parking Lot Light Out",            "Two parking lot lights in the basement are not working. Safety concern for night shift staff.",     "Electrical", "Basement - Parking",        "Medium",   "Assigned"),
        ("Mold on Ceiling",                  "There is visible mold growth on the cafeteria ceiling near the ventilation duct.",                  "Cleaning",   "Cafeteria",               "High",     "In Progress"),
        ("Projector Not Displaying",         "The projector in the main conference room is not displaying anything. HDMI port seems faulty.",     "IT Support", "Main Lobby",              "Medium",   "Assigned"),
        ("Elevator Making Noise",            "Elevator on the east wing is making grinding noise. Very unsettling for passengers.",               "Other",      "Main Lobby",              "High",     "Submitted"),
        ("Rooftop Drainage Blocked",         "The rooftop drainage is blocked causing water pooling. Risk of leakage to floors below.",          "Plumbing",   "Rooftop",                 "Critical", "Resolved"),
        ("Security Camera Offline",          "Security camera at the main entrance has been offline for 2 days.",                                 "Security",   "Main Lobby",              "High",     "In Progress"),
        ("Printer Network Issue",            "Office printer is offline on the network. Cannot print from any workstation in HR department.",     "IT Support", "Floor 1 - Room 101",       "Medium",   "Closed"),
        ("Chair Leg Broken",                 "One of the office chairs in the open workspace has a broken leg. It is a fall hazard.",            "Carpentry",  "Floor 1 - Room 101",       "Low",      "Resolved"),
        ("Generator Room Overheating",       "Temperature sensors in the generator room showing 45°C. Needs urgent ventilation check.",          "HVAC",       "Basement - Parking",        "Critical", "In Progress"),
        ("Water Cooler Leaking",             "The water dispenser on floor 3 is leaking from the bottom. Wet floor is a slip hazard.",           "Plumbing",   "Floor 3 - Lab",            "Medium",   "Submitted"),
        ("Fire Extinguisher Inspection Due", "Monthly inspection for fire extinguishers on floor 2 is overdue by 10 days.",                      "Security",   "Floor 2 - Conference Room A","High",   "Assigned"),
        ("Server Room UPS Beeping",          "The UPS unit in the server room has been beeping intermittently since last night.",                 "IT Support", "Floor 4 - Server Room",    "Critical", "In Progress"),
    ]

    for idx, (title, desc, cat, loc, prio, stat) in enumerate(sample_complaints):
        days_ago = random.randint(1, 90)
        created  = datetime.utcnow() - timedelta(days=days_ago)
        updated  = created + timedelta(hours=random.randint(1, 48))
        customer = random.choice(customers)
        tech     = None
        if stat in ["Assigned", "In Progress", "Resolved", "Closed"]:
            tech = random.choice(technicians)

        c = Complaint(
            complaint_id=f"FF-{idx+1:04d}",
            title=title,
            description=desc,
            category=cat,
            location=loc,
            priority=prio,
            status=stat,
            customer_id=customer.id,
            technician_id=tech.id if tech else None,
            resolution_notes="Issue resolved after thorough inspection and repair." if stat in ["Resolved","Closed"] else None,
            created_at=created,
            updated_at=updated,
        )
        db.add(c)
        db.commit()
        db.refresh(c)

        # Seed activity log
        db.add(ComplaintUpdate(complaint_id=c.id, author_id=customer.id, note="Complaint submitted.", status_changed_to="Submitted", created_at=created))
        if tech:
            db.add(ComplaintUpdate(complaint_id=c.id, author_id=admin.id, note=f"Assigned to {tech.full_name}.", status_changed_to="Assigned", created_at=created + timedelta(hours=2)))
        if stat in ["In Progress", "Resolved", "Closed"] and tech:
            db.add(ComplaintUpdate(complaint_id=c.id, author_id=tech.id, note="Work started. Inspecting the issue.", status_changed_to="In Progress", created_at=updated - timedelta(hours=5)))
        if stat in ["Resolved", "Closed"] and tech:
            db.add(ComplaintUpdate(complaint_id=c.id, author_id=tech.id, note="Issue resolved. All checks passed.", status_changed_to="Resolved", created_at=updated))
        db.commit()

    print("✅ Database seeded successfully!")
    print(f"\nDemo credentials (password: {DEMO_PASSWORD}):")
    print("  Admin:      admin@fixflow.com")
    print("  Technician: technician@fixflow.com")
    print("  Customer:   customer@fixflow.com")

if __name__ == "__main__":
    seed()
    db.close()
