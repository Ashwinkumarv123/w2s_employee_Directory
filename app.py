from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
from pydantic import BaseModel, Field
from typing import List, Optional
from bson import ObjectId
import time

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], 
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.on_event("startup")
async def  start_db_client():
    try:
        await client.admin.command('ping')
        print("mongoDB connected....")
    except Exception as e:
        print("DB connection failed...")

@app.middleware("http")
async def add_process_time_header(request: Request, call_next):
    start_time = time.time() # Start the clock
    
    response = await call_next(request) # Let the request finish
    
    process_time = time.time() - start_time # Calculate duration
    
    # Add the time to the response headers so you can see it in the browser
    response.headers["X-Process-Time"] = str(process_time)
    
    print(f"Request to {request.url.path} took {process_time} seconds")
    
    return response        

@app.post("/employees/", response_model= EmployeeResponse)

async def create_employee(employee: EmployeeCreate):
    employee_dict = employee. model_dump()
    result= await employee_collection.insert_one(employee_dict)

    # Insert aana data-va thirumba edukuroam
    created_employeeInDict = await employee_collection.find_one({"_id":result.inserted_id})

    # ipo mela iruka line namaku datava stringa mathi vekaporom 
    created_employeeInDict["_id"] = str(created_employeeInDict["_id"])

    return created_employeeInDict

@app.get("/employees/filter/", response_model=List[EmployeeResponse])
async def filter_employees(Department: str = None, role: str = None):
    query = {}
    
    # Dynamics-ah Case-Insensitive Regex query build panrom
    if Department:
        query["Department"] = {"$regex": Department, "$options": "i"}
    
    if role:
        query["role"] = {"$regex": role, "$options": "i"}

    cursor = employee_collection.find(query)
    employees = []
    
    async for doc in cursor:
        doc["_id"] = str(doc["_id"])
        employees.append(doc)
    
    return employees

@app.get("/employees/{id}",response_model=EmployeeResponse)
async def get_employee(id: str):
    if not ObjectId.is_valid(id):
        raise HTTPException(status_code=400,detail="invalidID Format")
    
    employee = await employee_collection.find_one({"_id": ObjectId(id)})

    if employee is None:
        raise HTTPException(status_code=404, detail="Employee not found")
    
    employee["_id"] = str(employee["_id"])
    return employee

@app. put("/employees/{id}",response_model=EmployeeResponse)
async def update_employee(id: str, employee_data: EmployeeCreate):
    if not ObjectId.is_valid(id):
        raise HTTPException(status_code=400,detail="InvalidID format")
    
    update_result= await employee_collection.update_one(
        {"_id": ObjectId(id)},
        {"$set": employee_data.model_dump()}
    )

    if update_result.matched_count == 0:
        raise HTTPException(status_code=404,detail="Employee not found")
    updated_employee = await employee_collection.find_one({"_id": ObjectId(id)})
    updated_employee["_id"] = str(updated_employee["_id"])

    return updated_employee
@app.delete("/employees/{id}")
async def delete_employee(id: str):
    # 1. Check if the ID format is valid
    if not ObjectId.is_valid(id):
        raise HTTPException(status_code=400, detail="Invalid ID format")

    # 2. Perform the delete operation
    delete_result = await employee_collection.delete_one({"_id": ObjectId(id)})

    # 3. If no document was deleted, raise a 404 error
    if delete_result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Employee not found")

    # 4. Return a success confirmation
    return {"message": "Employee deleted successfully"}

@app.get("/employees/stats/")
async def get_employee_stats():
    # MongoDB Aggregation Pipeline: Think of it like a factory conveyor belt
    pipeline = [
    {
        "$group": {
            "_id": "$Department",  # <--- Change 'd' to 'D' to match your data
            "count": {"$sum": 1},
            "average_skills": {"$avg": {"$size": "$skills"}}
        }
    },
        {
            "$sort": {"count": -1}              # Sort by highest count first
        }
    ]
    
    # Executing the pipeline
    cursor = employee_collection.aggregate(pipeline)
    results = await cursor.to_list(length=100)
    
    # Cleaning up the output for the frontend
    formatted_stats = [
        {"department": doc["_id"], "total": doc["count"], "avg_skills": round(doc["average_skills"], 2)} 
        for doc in results
    ]
    
    return formatted_stats