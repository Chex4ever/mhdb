# backend/app/models/base.py
from sqlalchemy.orm import DeclarativeBase
from app.core.database import Base

class BaseModel(Base):
    __abstract__ = True