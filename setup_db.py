import sqlite3
import os
from database import DB_PATH

def setup_database():
    """Initializes the SQLite database with the complete production schema and seed data."""
    print(f"Initializing database at: {DB_PATH}")
    
    if os.path.exists(DB_PATH):
        os.remove(DB_PATH)
        print("Existing database removed for fresh setup.")

    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()

    # 1. Employees (Static Profiles)
    cursor.execute('''
        CREATE TABLE employees (
            employee_id TEXT PRIMARY KEY,
            username TEXT UNIQUE,
            password TEXT,
            employee_name TEXT,
            base_location TEXT,
            skills TEXT
        )
    ''')
    
    # 2. Onroll (Active Shift Tracking)
    cursor.execute('''
        CREATE TABLE onroll (
            employee_id TEXT PRIMARY KEY,
            employee_name TEXT,
            base_location TEXT,
            skills TEXT,
            current_location_latitude REAL,
            current_location_longitude REAL,
            availability INTEGER DEFAULT 1
        )
    ''')

    # 3. Product Details (Customer Assets)
    cursor.execute('''
        CREATE TABLE product_details (
            product_serial_number TEXT PRIMARY KEY,
            product_name TEXT,
            customer_name TEXT,
            customer_phone TEXT,
            customer_email TEXT,
            customer_location TEXT,
            customer_location_latitude REAL,
            customer_location_longitude REAL,
            purchase_date TEXT,
            warranty TEXT
        )
    ''')

    # 4. Incident Details (Assignments & Dispatch)
    cursor.execute('''
        CREATE TABLE incident_details (
            incident_id TEXT PRIMARY KEY,
            product_serial_number TEXT,
            service_type TEXT,
            issue_description TEXT,
            severity TEXT,
            assigned_employee_id TEXT,
            assigned_employee_name TEXT,
            required_tools TEXT,
            standard_steps TEXT
        )
    ''')

    # 5. Issue Skills (RAG Mapping)
    cursor.execute('''
        CREATE TABLE issue_skills (
            issue_type TEXT PRIMARY KEY,
            suggested_skills TEXT
        )
    ''')

    # --- Seed Data ---
    
    # --- Seed Data (Production Scale) ---
    
    # 1. Employees (20 Technicians)
    emp_creds = [
        ("EMP-001", "asmith", "pass123", "Alice Smith", "New York", "electrical appliances, plumbing"),
        ("EMP-002", "bjohnson", "pass123", "Bob Johnson", "Los Angeles", "carpentry, painting, HVAC"),
        ("EMP-003", "cdavis", "pass123", "Charlie Davis", "Chicago", "electrical appliances, high-voltage"),
        ("EMP-004", "dmiller", "pass123", "Diana Miller", "Houston", "HVAC, refrigeration, ventilation"),
        ("EMP-005", "ewilson", "pass123", "Edward Wilson", "Phoenix", "solar panels, photovoltaics"),
        ("EMP-006", "fmoore", "pass123", "Fiona Moore", "Philadelphia", "plumbing, pipe-fitting, hydraulics"),
        ("EMP-007", "james", "bond", "James Bond", "London", "circuitry, security systems, electrical appliances"),
        ("EMP-008", "htaylor", "pass123", "Henry Taylor", "San Antonio", "mechanical, boilers, turbines"),
        ("EMP-009", "ianderson", "pass123", "Isabella Anderson", "San Diego", "electrical, smart meters, IoT"),
        ("EMP-010", "jthomas", "pass123", "Jack Thomas", "Dallas", "HVAC, heat pumps, cooling"),
        ("EMP-011", "kjackson", "pass123", "Kevin Jackson", "San Jose", "circuitry, micro-electronics"),
        ("EMP-012", "lwhite", "pass123", "Laura White", "Austin", "plumbing, water-treatment"),
        ("EMP-013", "mharris", "pass123", "Mark Harris", "Jacksonville", "wind turbines, renewables"),
        ("EMP-014", "neil", "patrick", "Neil Patrick", "San Francisco", "HVAC, building-automation"),
        ("EMP-015", "smartin", "pass123", "Sarah Martin", "Columbus", "electrical, lighting-systems"),
        ("EMP-016", "rthompson", "pass123", "Robert Thompson", "Indianapolis", "pumps, valves, fluid-dynamics"),
        ("EMP-017", "egarcia", "pass123", "Elena Garcia", "Fort Worth", "HVAC, ventilation, thermodynamics"),
        ("EMP-018", "dmartinez", "pass123", "David Martinez", "Charlotte", "electrical, safety-systems"),
        ("EMP-019", "trobinson", "pass123", "Thomas Robinson", "Detroit", "industrial-machinery, hydraulics"),
        ("EMP-020", "lclark", "pass123", "Linda Clark", "El Paso", "solar panels, battery-storage")
    ]
    cursor.executemany("INSERT INTO employees VALUES (?, ?, ?, ?, ?, ?)", emp_creds)

    # 2. Onroll Roster (Mapped 1:1 with Employees)
    # Generic coordinates provided for US cities
    onroll_data = [
        ("EMP-001", "Alice Smith", "New York", "electrical appliances, plumbing", 40.7128, -74.0060, 1),
        ("EMP-002", "Bob Johnson", "Los Angeles", "carpentry, painting, HVAC", 34.0522, -118.2437, 1),
        ("EMP-003", "Charlie Davis", "Chicago", "electrical appliances, high-voltage", 41.8781, -87.6298, 1),
        ("EMP-004", "Diana Miller", "Houston", "HVAC, refrigeration, ventilation", 29.7604, -95.3698, 1),
        ("EMP-005", "Edward Wilson", "Phoenix", "solar panels, photovoltaics", 33.4484, -112.0740, 1),
        ("EMP-006", "Fiona Moore", "Philadelphia", "plumbing, pipe-fitting, hydraulics", 39.9526, -75.1652, 1),
        ("EMP-007", "James Bond", "London", "circuitry, security systems, electrical appliances", 51.5074, -0.1278, 1),
        ("EMP-008", "Henry Taylor", "San Antonio", "mechanical, boilers, turbines", 29.4241, -98.4936, 1),
        ("EMP-009", "Isabella Anderson", "San Diego", "electrical, smart meters, IoT", 32.7157, -117.1611, 1),
        ("EMP-010", "Jack Thomas", "Dallas", "HVAC, heat pumps, cooling", 32.7767, -96.7970, 1),
        ("EMP-011", "Kevin Jackson", "San Jose", "circuitry, micro-electronics", 37.3382, -121.8863, 1),
        ("EMP-012", "Laura White", "Austin", "plumbing, water-treatment", 30.2672, -97.7431, 1),
        ("EMP-013", "Mark Harris", "Jacksonville", "wind turbines, renewables", 30.3322, -81.6557, 1),
        ("EMP-014", "Neil Patrick", "San Francisco", "HVAC, building-automation", 37.7749, -122.4194, 1),
        ("EMP-015", "Sarah Martin", "Columbus", "electrical, lighting-systems", 39.9612, -82.9988, 1),
        ("EMP-016", "Robert Thompson", "Indianapolis", "pumps, valves, fluid-dynamics", 39.7684, -86.1581, 1),
        ("EMP-017", "Elena Garcia", "Fort Worth", "HVAC, ventilation, thermodynamics", 32.7555, -97.3308, 1),
        ("EMP-018", "David Martinez", "Charlotte", "electrical, safety-systems", 35.2271, -80.8431, 1),
        ("EMP-019", "Thomas Robinson", "Detroit", "industrial-machinery, hydraulics", 42.3314, -83.0458, 1),
        ("EMP-020", "Linda Clark", "El Paso", "solar panels, battery-storage", 31.7619, -106.4850, 1)
    ]
    cursor.executemany("INSERT INTO onroll VALUES (?, ?, ?, ?, ?, ?, ?)", onroll_data)

    # 3. Product Details (10 Items)
    products = [
        ("ELEC-BRD-001", "Main Control Board", "Alice Green", "+1-555-0111", "agreen@example.com", "Chicago", 41.8781, -87.6298, "2023-01-15", "Active"),
        ("SOLR-PAN-202", "Infinity Solar Panel V3", "Bob White", "+1-555-0789", "bwhite@example.com", "Los Angeles", 34.0522, -118.2437, "2023-11-30", "Active"),
        ("CHLR-IND-777", "Industrial Chiller Unit XT", "David Miller", "+1-555-0222", "dmiller@example.com", "Houston", 29.7604, -95.3698, "2022-09-05", "Expired"),
        ("HVAC-SYS-505", "Smart HVAC System", "Sarah Jenkins", "+1-555-0333", "sjenkins@example.com", "New York", 40.7128, -74.0060, "2024-02-10", "Active"),
        ("PLUM-PMP-101", "High-Pressure Pump", "Michael Ross", "+1-555-0444", "mross@example.com", "London", 51.5074, -0.1278, "2021-12-05", "Expired"),
        ("TURB-WND-303", "Wind Turbine Generator", "Global Energy", "+44-20-1234", "ops@globalenergy.com", "Detroit", 42.3314, -83.0458, "2023-06-20", "Active"),
        ("BATT-STR-909", "Commercial Battery Pack", "Tech Logistics", "+1-555-0666", "storage@techlog.com", "Phoenix", 33.4484, -112.0740, "2024-01-05", "Active"),
        ("BOIL-IND-404", "Industrial Steam Boiler", "Steel Works Inc", "+1-555-0555", "facilities@steelworks.com", "San Antonio", 29.4241, -98.4936, "2022-05-18", "Expired"),
        ("METR-SMRT-808", "Enterprise Smart Meter", "City Grid", "+1-555-0999", "admin@citygrid.com", "San Diego", 32.7157, -117.1611, "2023-08-12", "Active"),
        ("VALV-PRSS-255", "Pressure Control Valve", "Aqua Flow", "+1-555-0888", "support@aquaflow.com", "Austin", 30.2672, -97.7431, "2020-11-20", "Expired")
    ]
    cursor.executemany("INSERT INTO product_details VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)", products)

    # 4. Issue Skills (10 RAG Mappings)
    skills_map = [
        ("Electrical Short Circuit", "circuitry, high-voltage, electrical appliances"),
        ("HVAC Malfunction", "refrigeration, HVAC, ventilation system repair"),
        ("Plumbing Leak", "pipe-fitting, hydraulics, plumbing repair"),
        ("Electronic Failure", "circuitry, electrical appliances, troubleshooting"),
        ("Solar Panel Degradation", "solar panels, photovoltaics, power-diagnostics"),
        ("Boiler Overheating", "boilers, steam-systems, pressure-valves"),
        ("Turbine Vibration", "wind turbines, mechanical-alignment, turbines"),
        ("Smart Meter Offline", "IoT, smart meters, networking, data-telemetry"),
        ("Pump Seizure", "pumps, valves, fluid-dynamics, motor-repair"),
        ("Battery Thermal Runaway", "battery-storage, thermal-management, lithium-safety")
    ]
    cursor.executemany("INSERT INTO issue_skills VALUES (?, ?)", skills_map)

    conn.commit()
    conn.close()
    print("✅ Database successfully initialized with modular schema.")

if __name__ == "__main__":
    setup_database()
