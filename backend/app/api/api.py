# backend/app/api/api.py
from fastapi import APIRouter
from app.api.endpoints import patient

api_router = APIRouter()
api_router.include_router(patient.router)