import sqlite3
import os

DB_PATH = os.path.join(os.path.dirname(__file__), "skills.db")

def get_db_connection():
    """Returns a thread-safe connection to the SQLite database with Row factory enabled."""
    conn = sqlite3.connect(DB_PATH, check_same_thread=False)
    conn.row_factory = sqlite3.Row
    return conn

def execute_query(query, params=(), commit=False):
    """Executes a single query and optionally commits the transaction."""
    conn = get_db_connection()
    try:
        cursor = conn.cursor()
        cursor.execute(query, params)
        if commit:
            conn.commit()
            return cursor.rowcount
        return cursor.fetchall()
    finally:
        conn.close()

def fetch_one(query, params=()):
    """Fetches a single record from the database."""
    conn = get_db_connection()
    try:
        cursor = conn.cursor()
        cursor.execute(query, params)
        return cursor.fetchone()
    finally:
        conn.close()
