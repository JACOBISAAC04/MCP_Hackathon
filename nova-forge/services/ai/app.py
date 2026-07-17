from fastapi import FastAPI
from pydantic import BaseModel
from diagnose import diagnose

app = FastAPI(title="NovaForge AI Engine")


class SensorData(BaseModel):
    machine: str
    temperature: float
    vibration: float
    pressure: float
    rpm: float


@app.get("/")
def home():
    return {"message": "NovaForge AI Engine Running"}


@app.post("/diagnose")
def diagnose_endpoint(data: SensorData):
    return diagnose(
        data.machine,
        data.temperature,
        data.vibration,
        data.pressure,
        data.rpm,
    )