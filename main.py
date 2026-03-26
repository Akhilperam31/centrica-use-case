from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import uvicorn
from typing import List
from create_incident import process_incident
from tool_agent import trigger_tool_agent
from database import get_db_connection, execute_query, fetch_one

app = FastAPI(title="Workforce Dispatch API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

# --- Models ---
class IncidentRequest(BaseModel):
    issue_description: str
    product_serial_number: str
    consent_given: bool = False

class StatusUpdate(BaseModel):
    is_onroll: bool

class LoginRequest(BaseModel):
    username: str
    password: str

class ProfileUpdate(BaseModel):
    employee_name: str
    base_location: str
    skills: str

class ToolAnalysisRequest(BaseModel):
    issue_description: str
    severity: str

# --- Endpoints ---

@app.get("/")
async def root():
    return {"status": "online", "message": "Multi-Agent Workforce API"}

@app.post("/api/incident")
async def create_new_incident(request: IncidentRequest):
    result = process_incident(
        issue_description=request.issue_description,
        product_serial_number=request.product_serial_number,
        consent_given=request.consent_given
    )
    if "error" in result:
        raise HTTPException(status_code=400, detail=result["error"])
    return result

@app.post("/api/tool_analysis")
async def analyze_required_tools(request: ToolAnalysisRequest):
    result = trigger_tool_agent(request.issue_description, request.severity)
    return {
        "status": "success", 
        "required_tools": result.get("tools"), 
        "standard_steps": result.get("steps")
    }

@app.post("/api/employee/login")
async def employee_login(request: LoginRequest):
    row = fetch_one(
        "SELECT employee_id, employee_name, base_location, skills FROM employees WHERE username=? AND password=?",
        (request.username, request.password)
    )
    if row:
        return {"status": "success", "employee": dict(row)}
    raise HTTPException(status_code=401, detail="Invalid username or password.")

@app.get("/api/employee/{employee_id}")
async def get_employee_profile(employee_id: str):
    emp_row = fetch_one(
        "SELECT employee_id, employee_name, base_location, skills FROM employees WHERE employee_id=?", 
        (employee_id,)
    )
    if not emp_row:
        raise HTTPException(status_code=404, detail="Employee not found")
        
    inc_rows = execute_query(
        "SELECT * FROM incident_details WHERE assigned_employee_id=?", 
        (employee_id,)
    )
    
    onroll_row = fetch_one("SELECT availability FROM onroll WHERE employee_id=?", (employee_id,))
    is_onroll = bool(onroll_row["availability"]) if onroll_row else False
    
    employee_data = dict(emp_row)
    employee_data["is_onroll"] = is_onroll
    
    return {
        "status": "success",
        "employee": employee_data,
        "assigned_incidents": [dict(r) for r in inc_rows]
    }

@app.post("/api/employee/{employee_id}/toggle_status")
async def toggle_employee_status(employee_id: str, status: StatusUpdate):
    avail = 1 if status.is_onroll else 0
    execute_query(
        "UPDATE onroll SET availability = ? WHERE employee_id = ?",
        (avail, employee_id),
        commit=True
    )
    return {"status": "success", "is_onroll": status.is_onroll}

@app.put("/api/employee/{employee_id}")
async def update_employee_profile(employee_id: str, profile: ProfileUpdate):
    execute_query(
        "UPDATE employees SET employee_name=?, base_location=?, skills=? WHERE employee_id=?",
        (profile.employee_name, profile.base_location, profile.skills, employee_id),
        commit=True
    )
    execute_query(
        "UPDATE onroll SET employee_name=?, base_location=?, skills=? WHERE employee_id=?",
        (profile.employee_name, profile.base_location, profile.skills, employee_id),
        commit=True
    )
    return {"status": "success"}

@app.get("/api/admin/{table_name}")
async def get_admin_table(table_name: str):
    valid_tables = ["employees", "onroll", "product_details", "incident_details", "issue_skills"]
    if table_name not in valid_tables:
        raise HTTPException(status_code=404, detail="Table not found")
    rows = execute_query(f"SELECT * FROM {table_name}")
    return [dict(r) for r in rows]

@app.put("/api/admin/{table_name}")
async def sync_admin_table(table_name: str, data: List[dict]):
    valid_tables = {
        "employees": "employee_id",
        "onroll": "employee_id",
        "product_details": "product_serial_number",
        "incident_details": "incident_id",
        "issue_skills": "issue_type"
    }
    if table_name not in valid_tables:
        raise HTTPException(status_code=404, detail="Table not found")
    
    pk = valid_tables[table_name]
    for row in data:
        # Construct dynamic UPDATE query
        cols = [k for k in row.keys() if k != pk]
        vals = [row[k] for k in cols] + [row[pk]]
        set_clause = ", ".join([f"{c}=?" for c in cols])
        execute_query(f"UPDATE {table_name} SET {set_clause} WHERE {pk}=?", tuple(vals), commit=True)
    
    return {"message": f"Table {table_name} synchronized successfully"}

if __name__ == "__main__":
    uvicorn.run(app, host="0.0.0.0", port=8001)
