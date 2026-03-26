import os
import math
from dotenv import load_dotenv
from crewai import Agent, Task, Crew
from crewai.tools import BaseTool
from tool_agent import trigger_tool_agent
from database import execute_query, get_db_connection

load_dotenv()

def haversine(lon1, lat1, lon2, lat2):
    """Calculates geospatial distance in kilometers."""
    lon1, lat1, lon2, lat2 = map(math.radians, [lon1, lat1, lon2, lat2])
    dlon = lon2 - lon1 
    dlat = lat2 - lat1 
    a = math.sin(dlat/2)**2 + math.cos(lat1) * math.cos(lat2) * math.sin(dlon/2)**2
    return 2 * math.asin(math.sqrt(a)) * 6371

class SQLiteRagTool(BaseTool):
    name: str = "Skills Mapping Tool"
    description: str = "Retrieves required skills for a specific issue type from the database."

    def _run(self, issue_type: str) -> str:
        rows = execute_query(
            "SELECT suggested_skills FROM issue_skills WHERE issue_type LIKE ? OR ? LIKE issue_type",
            (f"%{issue_type}%", f"%{issue_type}%")
        )
        if rows:
            return f"Required Skills: {rows[0]['suggested_skills']}"
        return "No specific skills mapping found."

class FetchEmployeesTool(BaseTool):
    name: str = "Fetch Available Technicians"
    description: str = "Lists available technicians with calculated distances for matching."
    customer_lat: float = 0.0
    customer_lon: float = 0.0

    def _run(self) -> str:
        rows = execute_query(
            "SELECT employee_id, employee_name, base_location, skills, current_location_latitude, current_location_longitude FROM onroll WHERE availability = 1"
        )
        if not rows:
            return "No available technicians found."
        
        output = f"Customer Location: {self.customer_lat}, {self.customer_lon}\n"
        for r in rows:
            dist = haversine(self.customer_lon, self.customer_lat, r['current_location_longitude'], r['current_location_latitude'])
            output += f"- ID: {r['employee_id']}, Name: {r['employee_name']}, Skills: [{r['skills']}], Distance: {dist:.1f} km\n"
        return output

def trigger_agent(incident_id, issue_description, severity, customer_lat=0.0, customer_lon=0.0):
    """Orchestrates the dispatch and diagnostic intelligence crew."""
    print(f"\n▶ Automated Dispatch Pipeline for {incident_id}...")
    
    # 1. Dispatch Agents
    dispatcher = Agent(
        role="Skill Analyst",
        goal="Determine what skills are needed for the issue.",
        backstory="Expert technical dispatcher identifying required competencies.",
        tools=[SQLiteRagTool()],
        verbose=True
    )

    matcher = Agent(
        role="Workforce Matcher",
        goal="Find the best available technician based on skills and proximity.",
        backstory="Workforce coordinator optimizing technician assignments.",
        tools=[FetchEmployeesTool(customer_lat=customer_lat, customer_lon=customer_lon)],
        verbose=True
    )

    # 2. Tasks
    analyze_task = Task(
        description=f"Analyze issue: {issue_description}. Extract required skills from database.",
        expected_output="Detailed list of required skills.",
        agent=dispatcher
    )

    match_task = Task(
        description="Match technicians using 50% skill score and 50% proximity. Pick ONLY the single best candidate.",
        expected_output="Format: 'Employee ID: <id>, Name: <name>'",
        agent=matcher,
        context=[analyze_task]
    )

    crew = Crew(agents=[dispatcher, matcher], tasks=[analyze_task, match_task], verbose=True)
    result_str = str(crew.kickoff())

    # 3. Synchronize Assignment & Trigger Diagnostics
    try:
        if "Employee ID: " in result_str and ", Name: " in result_str:
            emp_id = result_str.split("Employee ID: ")[1].split(", Name: ")[0].strip().split("\n")[0].split(" ")[0].strip(",")
            emp_name = result_str.split(", Name: ")[1].strip().split("\n")[0]
            
            print(f"✅ Assigning {incident_id} to {emp_name} ({emp_id})")
            
            conn = get_db_connection()
            cursor = conn.cursor()
            
            # Atomic update: Assign technician, Set Tools/Steps, Toggle Availability
            analysis = trigger_tool_agent(issue_description, severity)
            cursor.execute(
                "UPDATE incident_details SET assigned_employee_id=?, assigned_employee_name=?, required_tools=?, standard_steps=? WHERE incident_id=?",
                (emp_id, emp_name, analysis.get("tools"), analysis.get("steps"), incident_id)
            )
            cursor.execute("UPDATE onroll SET availability=0 WHERE employee_id=?", (emp_id,))
            conn.commit()
            conn.close()
            
            return f"Technician {emp_name} ({emp_id}) has been dispatched."
    except Exception as e:
        print(f"❌ Error during dispatch synchronization: {e}")
        
    return result_str
