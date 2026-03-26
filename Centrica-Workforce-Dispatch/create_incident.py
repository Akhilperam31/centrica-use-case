import os
import uuid
from openai import OpenAI
from dotenv import load_dotenv
from observer_agent import trigger_agent
from database import execute_query, fetch_one

load_dotenv()

def process_incident(issue_description: str, product_serial_number: str, consent_given: bool = False):
    """
    Processes an incident by verifying the product, classifying severity via LLM, 
    and triggering the automated dispatch and diagnostic pipeline.
    """
    product_info = fetch_one('''
        SELECT customer_name, product_name, purchase_date, warranty, customer_location_latitude, customer_location_longitude
        FROM product_details 
        WHERE product_serial_number = ?
    ''', (product_serial_number,))

    if not product_info:
        return {"error": f"Product Serial Number '{product_serial_number}' not found."}

    customer_name, product_name, purchase_date, warranty, cust_lat, cust_lon = product_info
    
    prompt = f"""
    Format the following data EXACTLY as shown below, appending the Issue, Severity, and a brief Warranty Status at the end. Do not include any other text, markdown formatting, or bullet points:

    Product Serial: {product_serial_number}
    Product Name:   {product_name}
    Customer Name:  {customer_name}
    Purchase Date:  {purchase_date}
    Warranty:       {warranty}
    Issue:          {issue_description}
    Severity:       [Classify the severity of the issue as Low, Medium, or High]
    Warranty Status: [If the warranty is valid and active, print EXACTLY "your product is in warrenty coverage and we are happy to provide you the service". If it is expired, print EXACTLY "your product warrenty is expried, so it is a chargable service."]
    
    At the very end of your response, on a new line, print exactly "WARRANTY_STATUS: ACTIVE" if the warranty is valid, or "WARRANTY_STATUS: EXPIRED" if it is expired.
    """
    
    client = OpenAI(api_key=os.getenv("OPENAI_API_KEY"))
    try:
        response = client.chat.completions.create(
            model="gpt-4o",
            messages=[
                {"role": "system", "content": "You are a helpful customer support analysis AI."},
                {"role": "user", "content": prompt}
            ],
            temperature=0.1
        )
        
        llm_output = response.choices[0].message.content.strip()
        display_text = llm_output.replace("WARRANTY_STATUS: ACTIVE", "").replace("WARRANTY_STATUS: EXPIRED", "").strip()
        
        severity = "Unknown"
        for line in display_text.split("\n"):
            if line.strip().startswith("Severity:"):
                severity = line.split("Severity:")[1].strip()
        
        service_type = "Free"
        if "WARRANTY_STATUS: EXPIRED" in llm_output:
            if not consent_given:
                return {
                    "status": "consent_required",
                    "display_text": display_text,
                    "message": "Your warranty is expired, so it is a chargeable service."
                }
            service_type = "Chargeable"
        
        incident_id = f"INC-{str(uuid.uuid4().hex)[:6].upper()}"
        
        # Insert incident base data
        execute_query(
            "INSERT INTO incident_details (incident_id, product_serial_number, service_type, issue_description, severity) VALUES (?, ?, ?, ?, ?)",
            (incident_id, product_serial_number, service_type, issue_description, severity),
            commit=True
        )
        
        # Trigger agents for dispatch and diagnostic
        dispatch_result = trigger_agent(incident_id, issue_description, severity, cust_lat, cust_lon)
        
        return {
            "status": "success",
            "incident_id": incident_id,
            "product_serial_number": product_serial_number,
            "service_type": service_type,
            "severity": severity,
            "display_text": display_text,
            "suggested_skills": dispatch_result
        }
    
    except Exception as e:
        return {"error": str(e)}
