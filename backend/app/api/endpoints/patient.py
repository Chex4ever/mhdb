# backend/app/api/endpoints/patient.py
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from app.db.session import get_db
from app.schemas.patient import Patient, PatientCreate, PatientUpdate
from app.crud.patient import (
    get_patient, get_patients, create_patient, update_patient, delete_patient
)

router = APIRouter(prefix="/patients", tags=["patients"])

@router.get("/", response_model=List[Patient])
def read_patients(skip: int = 0, limit: int = 100, db: Session = Depends(get_db)):
    patients = get_patients(db, skip=skip, limit=limit)
    return patients

@router.get("/{patient_id}", response_model=Patient)
def read_patient(patient_id: int, db: Session = Depends(get_db)):
    patient = get_patient(db, patient_id)
    if patient is None:
        raise HTTPException(status_code=404, detail="Patient not found")
    return patient

@router.post("/", response_model=Patient)
def create_new_patient(patient: PatientCreate, db: Session = Depends(get_db)):
    return create_patient(db, patient)

@router.put("/{patient_id}", response_model=Patient)
def update_existing_patient(patient_id: int, patient: PatientUpdate, db: Session = Depends(get_db)):
    updated_patient = update_patient(db, patient_id, patient)
    if updated_patient is None:
        raise HTTPException(status_code=404, detail="Patient not found")
    return updated_patient

@router.delete("/{patient_id}", response_model=Patient)
def delete_existing_patient(patient_id: int, db: Session = Depends(get_db)):
    deleted_patient = delete_patient(db, patient_id)
    if deleted_patient is None:
        raise HTTPException(status_code=404, detail="Patient not found")
    return deleted_patient