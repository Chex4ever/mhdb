# backend/app/schemas/medhistory.py
from pydantic import BaseModel
from datetime import date
from typing import Optional
from enum import Enum

class PaymentType(str, Enum):
    OMS = "oms"
    BUDGET = "budget"
    OTHER = "other"

class ResultType(str, Enum):
    DIED = "died"
    DISCHARGED = "discharged"
    TRANSFERRED = "transferred"

class MedHistoryBase(BaseModel):
    number: str
    date_in: Optional[date] = None
    date_out: Optional[date] = None
    ds: Optional[str] = None
    history_comment: Optional[str] = None
    department: Optional[str] = None
    month: Optional[int] = None
    scan_conclusion: Optional[str] = None
    defect_code: Optional[str] = None
    actualization_date: Optional[date] = None
    id_patient: Optional[int] = None
    payment_type: Optional[PaymentType] = None
    result: Optional[ResultType] = None
    trup: Optional[bool] = False
    duplicate_check: Optional[bool] = False
    id_retention: Optional[int] = None
    last_movement: Optional[int] = None

class MedHistoryCreate(MedHistoryBase):
    pass

class MedHistoryUpdate(MedHistoryBase):
    pass

class MedHistory(MedHistoryBase):
    id: int
    
    class Config:
        from_attributes = True