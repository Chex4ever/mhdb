# backend/app/models/medhistory.py
from sqlalchemy import Column, Integer, String, Date, ForeignKey, Enum
from sqlalchemy.orm import relationship
from app.models.base import BaseModel
import enum

class PaymentType(str, enum.Enum):
    OMS = "oms"
    BUDGET = "budget"
    OTHER = "other"

class ResultType(str, enum.Enum):
    DIED = "died"
    DISCHARGED = "discharged"
    TRANSFERRED = "transferred"

class MedHistory(BaseModel):
    __tablename__ = "medhistory"
    
    id = Column(Integer, primary_key=True, index=True)
    number = Column(String, nullable=False)
    date_in = Column(Date)
    date_out = Column(Date)
    ds = Column(String)
    history_comment = Column(String)
    id_patient = Column(Integer, ForeignKey("patient.id"))
    payment_type = Column(Enum(PaymentType))
    result = Column(Enum(ResultType))
    id_retention = Column(Integer, ForeignKey("retention.id"))
    last_movement = Column(Integer, ForeignKey("medhistory_movement.id"))
    
    patient = relationship("Patient")