import os
from dotenv import load_dotenv
from crewai import Agent, Task, Crew

load_dotenv()

def trigger_tool_agent(issue_description: str, severity: str):
    """
    Analyzes an incident to suggest both the necessary tools 
    and the step-by-step procedures to solve the issue.
    """
    print(f"\n🛠️ Technical Diagnostic Agents Analyzing {severity} Severity Issue...")
    
    # 1. Agents
    tool_specialist = Agent(
        role="Technical Equipment Specialist",
        goal="Identify required professional tools for the technician.",
        backstory="Industrial maintenance expert ensuring technicians are fully equipped.",
        verbose=True
    )

    procedure_specialist = Agent(
        role="SOP Procedure Specialist",
        goal="Develop a safety-first step-by-step repair guide.",
        backstory="Veteran field engineer creating actionable repair protocols.",
        verbose=True
    )

    # 2. Tasks
    tools_task = Task(
        description=f"List all necessary tools for: {issue_description}",
        expected_output="Categorized list: 'Standard Kit' and 'Specialized Equipment'.",
        agent=tool_specialist
    )

    steps_task = Task(
        description=f"Provide a step-by-step technical guide for: {issue_description}",
        expected_output="Numbered list of standard repair steps (minimum 5).",
        agent=procedure_specialist
    )

    # 3. Execution
    crew = Crew(agents=[tool_specialist, procedure_specialist], tasks=[tools_task, steps_task], verbose=True)
    crew.kickoff()
    
    return {
        "tools": str(tools_task.output.raw if hasattr(tools_task, 'output') else ""),
        "steps": str(steps_task.output.raw if hasattr(steps_task, 'output') else "")
    }
