# backend/app/schemas/patient.py
from pydantic import BaseModel
from datetime import date
from typing import Optional

class PatientBase(BaseModel):
    first_name: Optional[str] = None
    last_name: str
    patronymic: Optional[str] = None
    birthdate: Optional[date] = None
    police: Optional[str] = None
    SNILS: Optional[str] = None

class PatientCreate(PatientBase):
    pass

class PatientUpdate(PatientBase):
    pass

class Patient(PatientBase):
    id: int
    
    class Config:
        from_attributes = True