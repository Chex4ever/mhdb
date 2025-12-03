# backend/app/models/patient.py
from sqlalchemy import Column, Integer, String, Date
from app.models.base import BaseModel

class Patient(BaseModel):
    __tablename__ = "patient"
    
    id = Column(Integer, primary_key=True, index=True)
    first_name = Column(String(64))
    last_name = Column(String(64), nullable=False)
    patronymic = Column(String(64))
    birthdate = Column(Date)
    police = Column(String(16))
    SNILS = Column(String(11))