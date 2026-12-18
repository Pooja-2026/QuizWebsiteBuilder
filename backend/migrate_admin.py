import os
import psycopg2
from werkzeug.security import generate_password_hash
from dotenv import load_dotenv

load_dotenv()

def migrate():
    try:
        conn = psycopg2.connect(os.getenv('DATABASE_URL'))
        cur = conn.cursor()
        conn.autocommit = True
        
        print("Adding is_admin column to users table...")
        try:
            cur.execute("ALTER TABLE users ADD COLUMN is_admin BOOLEAN DEFAULT FALSE;")
            print("Successfully added is_admin column.")
        except Exception as e:
            if "already exists" in str(e):
                print("is_admin column already exists.")
            else:
                raise e

        # Admin credentials as requested
        admin_email = "admin"
        admin_password = "admin123"
        password_hash = generate_password_hash(admin_password)
        
        print(f"Setting {admin_email} as admin...")
        # Try to insert or update the admin user
        cur.execute("""
            INSERT INTO users (full_name, email, password_hash, is_admin)
            VALUES ('Administrator', %s, %s, TRUE)
            ON CONFLICT (email) 
            DO UPDATE SET 
                password_hash = EXCLUDED.password_hash,
                is_admin = TRUE,
                full_name = 'Administrator';
        """, (admin_email, password_hash))
        print("Successfully updated admin status and password.")

        cur.close()
        conn.close()
    except Exception as e:
        print(f"Migration Error: {e}")

if __name__ == "__main__":
    migrate()
