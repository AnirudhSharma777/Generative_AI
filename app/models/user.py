from datetime import datetime, timezone
from uuid import uuid4

def create_user_document(name:str,email:str,password_hash:str):
    return {
        "_id":str(uuid4()),
        "name": name,
        "email": email.lower().strip(),
        "password_hash": password_hash,
        "is_email_verified": False,
        "is_active" : True,
        "created_at": datetime.now(timezone.utc),
        "updated_at": datetime.now(timezone.utc)
    }