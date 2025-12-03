# backend/app/db/session.py
from app.core.database import SessionLocal

def get_db():
    return SessionLocal()