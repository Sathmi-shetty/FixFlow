
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.core.database import Base, engine
from app.routes import auth, complaints, users, analytics

# Create tables
Base.metadata.create_all(bind=engine)

app = FastAPI(title="FixFlow API", version="1.0.0")

# CORS configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://localhost:5174",
        "http://localhost:5175",
        "http://localhost:5176",
        "http://localhost:3000",
        "http://127.0.0.1:5176",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Routers
app.include_router(auth.router)
app.include_router(complaints.router)
app.include_router(users.router)
app.include_router(analytics.router)


@app.get("/")
def root():
    return {"message": "FixFlow API is running", "version": "1.0.0"}
