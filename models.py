from motor.motor_asyncio import AsyncIOMotorClient
from pydantic import BaseModel, EmailStr, Field, ConfigDict
from typing import List

mongodb_url = "mongodb://localhost:27017"

client = AsyncIOMotorClient(mongodb_url)
database = client.emp_dir
employee_collection = database.get_collection("employees")

class EmployeeCreate(BaseModel):
    name: str
    email: str
    Department: str
    role: str
    skills: list[str]

class EmployeeResponse(EmployeeCreate):
    id: str = Field(alias="_id")

    model_config = ConfigDict(populate_by_name=True)