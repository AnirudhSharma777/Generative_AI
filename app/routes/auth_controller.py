from fastapi import APIRouter, HTTPException, Request, status, Depends
import logging
import jwt
from pydantic import BaseModel, EmailStr, Field
from starlette.concurrency import run_in_threadpool
from datetime import datetime, timezone, timedelta
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials

from app.services.jwt_service import decode_access_token
from app.models.user import create_user_document
from app.services.password_service import hash_password, verify_password
from app.services.email_service import send_verification_email
from app.services.otp_service import generate_otp, hash_otp, store_otp, verify_otp
from app.services.jwt_service import create_access_token

logger = logging.getLogger(__name__)

security = HTTPBearer()


class UserRegisterRequest(BaseModel):
    name: str = Field(min_length=2, max_length=100)
    email: EmailStr
    password: str = Field(min_length=8, max_length=128)

class UserRegisterResponse(BaseModel):
    message: str
    user_id: str
    email:EmailStr


class VerifyOTPRequest(BaseModel):
    email: EmailStr
    otp: str = Field(pattern=r"^\d{6}$")


class VerifyOTPResponse(BaseModel):
    message: str
    access_token: str
    token_type: str = "bearer"
    expires_in: int

class ResendOTPRequest(BaseModel):
    email: EmailStr


class OTPResponse(BaseModel):
    message: str

class loginRequest(BaseModel):
    email: EmailStr
    password: str

class loginResponse(BaseModel):
    message: str
    access_token: str
    token_type: str = "bearer"
    expires_in: int

router = APIRouter(
    prefix="/api/v1/auth",
    tags=["auth"]
)

@router.post("/register")
async def register_user(user_data:UserRegisterRequest, request:Request):


    db = request.app.state.db

    email = str(user_data.email).lower().strip()

    existing_user = await db.user.find_one({
        "email": email
    })

    if existing_user:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Email is already registered"
        )

    password_hash = hash_password(user_data.password)

    user_document = create_user_document(
        name=user_data.name.strip(),
        email = user_data.email.strip(),
        password_hash= password_hash
    )

    await db.user.insert_one(user_document)

    otp = generate_otp()

    otp_hash = hash_otp(otp)

    await store_otp(
        db=db,
        user_id = user_document["_id"],
        otp_hash=otp_hash
    )

    try:
        await run_in_threadpool(
            send_verification_email,
            email,
            otp
        )
    except Exception:
        logger.exception("Verification email delivery failed for %s", email)
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Unable to send verification email, Please try again later."
        )

    return UserRegisterResponse(
        message="Registration successful. Please verify your email using the OTP.",
        user_id=user_document["_id"],
        email=email
    )


@router.post("/verify-otp")
async def verify_user(otp_data:VerifyOTPRequest,request:Request):

    db = request.app.state.db

    email = str(otp_data.email).lower().strip()

    user  = await db.user.find_one({
        "email" : email
    })

    if not user:
        raise HTTPException(
            status_code = 404,
            detail="User not found"
        )

    otp_document = await db.otp_verifications.find_one({
        "user_id":user["_id"],
        "expires_at": {
            "$gt": datetime.now(timezone.utc) 
        }
    })

    if not otp_document:
        raise HTTPException(
            status_code = 404,
            detail="OTP has expired. Please request a new OTP."
        )

    if otp_document["attempts"] >= 5:
        raise HTTPException(
            status_code=429,
            detail="Maximum OTP attempts exceeded. Please request a new OTP"
        )

    is_valid = verify_otp(
        otp_data.otp,
        otp_document["otp_hash"]
    )

    if not is_valid:

        await db.otp_verifications.update_one(
            {
                "_id": otp_document["_id"],
                "attempts": {"$lt": 5}
            },
            {
                "$inc": {"attempts": 1}
            }
        )

        raise HTTPException(
            status_code=400,
            detail="Invalid OTP"
        )

    # 6. Mark user email as verified
    result = await db.user.update_one(
        {
            "_id": user["_id"],
            "is_email_verified": False
        },
        {
            "$set": {
                "is_email_verified": True,
                "updated_at": datetime.now(timezone.utc)
            }
        }
    )

    if result.modified_count != 1:
        raise HTTPException(
            status_code=409,
            detail="Unable to verify user account"
        )


    # 7. Delete OTP after successful verification
    await db.otp_verifications.delete_one({
        "_id": otp_document["_id"]
    })

    access_token = create_access_token(user["_id"])

    return VerifyOTPResponse(
        message="Email verified successfully",
        access_token=access_token,
        token_type="bearer",
        expires_in=86400
    )


@router.post(
    "/resend-otp",
    response_model=OTPResponse
)
async def resend_user_otp(
    otp_data: ResendOTPRequest,
    request: Request
):
    db = request.app.state.db

    email = str(otp_data.email).lower().strip()

    # 1. Find user
    user = await db.user.find_one({
        "email": email
    })

    if not user or user["is_email_verified"]:
        return OTPResponse(
            message="If the account requires verification, a new OTP will be sent."
        )

    now = datetime.now(timezone.utc)

    # 2. Apply 60-second resend cooldown
    recent_otp = await db.otp_verifications.find_one({
        "user_id": user["_id"],
        "created_at": {
            "$gt": now - timedelta(seconds=60)
        }
    })

    if recent_otp:
        raise HTTPException(
            status_code=429,
            detail="Please wait 60 seconds before requesting another OTP."
        )

    # 3. Generate new OTP
    otp = generate_otp()

    # 4. Hash OTP
    otp_hash = hash_otp(otp)

    # 5. Replace previous OTP in MongoDB
    await store_otp(
        db=db,
        user_id=user["_id"],
        otp_hash=otp_hash
    )

    # 6. Send new OTP through Gmail
    try:
        await run_in_threadpool(
            send_verification_email,
            email,
            otp
        )
    except Exception:
        logger.exception("OTP resend email delivery failed for %s", email)
        raise HTTPException(
            status_code=503,
            detail="Unable to send verification email. Please try again later."
        )

    return OTPResponse(
        message="If the account requires verification, a new OTP will be sent."
    )



@router.post("/login")
async def loginUser(login_data:loginRequest, request:Request) -> loginResponse:

    db = request.app.state.db

    email = login_data.email.lower().strip()
    user = await db.user.find_one({
        "email":email
    })

    if not user:
        raise HTTPException(
            status_code=401,
            detail="Invalid email or password"
        )

    if not user.get("is_active",False):
        raise HTTPException(
            status_code=403,
            detail="Your account is inactive"
        )

    if not user.get("is_email_verified",False):
        raise HTTPException(
            status_code=403,
            detail="Please verify your email first"
        )

    password = verify_password(login_data.password,user.get("password_hash"))


    if not password:
        raise HTTPException(
            status_code=401,
            detail="Invalid email and password"
        )

    access_token = create_access_token(user["_id"])
    
    return loginResponse(
        message="login successfully",
        access_token=access_token,
        token_type="bearer",
        expires_in=86400
    )

async def get_current_user(
    credentials: HTTPAuthorizationCredentials = Depends(security),
    request: Request = None
):
    token = credentials.credentials

    try:
        payload = decode_access_token(token)
        user_id = payload.get("sub")

        if not user_id:
            raise HTTPException(
                status_code=401,
                detail="Invalid authentication token"
            )

    except jwt.InvalidTokenError:
        raise HTTPException(
            status_code=401,
            detail="Invalid or expired token"
        )

    user = await request.app.state.db.user.find_one({
        "_id": user_id
    })

    if not user or not user.get("is_active"):
        raise HTTPException(
            status_code=401,
            detail="User account is inactive or does not exist"
        )

    if not user.get("is_email_verified"):
        raise HTTPException(
            status_code=403,
            detail="Please verify your email first"
        )

    return user

async def get_optional_current_user(credentials: HTTPAuthorizationCredentials | None = Depends(
        HTTPBearer(auto_error=False)
), request: Request = None):

    if credentials is None:
        return None

    token = credentials.credentials

    try:
        payload = decode_access_token(token)
        user_id = payload.get("sub")

        if not isinstance(user_id,str) or not user_id:
            raise HTTPException(
                status_code= 401,
                detail="Invalid authentication token"
            )

    except jwt.InvalidTokenError:
        raise HTTPException(
            status_code=401,
            detail="Invalid or expired token"
        )

    user = await request.app.state.db.user.find_one({
        "_id":user_id
    })

    if not user or not user.get("is_active"):
        raise HTTPException(
            status_code=403,
            detail="User account is inactive or does not exist"
        )


    if not user.get("is_email_verified"):
        raise HTTPException(
            status_code=403,
            detail="Please verify your email first"
        )

    return user