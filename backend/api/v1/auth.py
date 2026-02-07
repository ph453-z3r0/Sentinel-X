from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.security import OAuth2PasswordBearer, OAuth2PasswordRequestForm
from datetime import timedelta
from typing import Annotated
from models.user import User, UserCreate, Token, UserInDB
from core.security import verify_password, get_password_hash, create_access_token, ACCESS_TOKEN_EXPIRE_MINUTES
from db import db_manager
from jose import JWTError, jwt
from core.security import SECRET_KEY, ALGORITHM
import uuid

router = APIRouter(prefix="/api/v1/auth", tags=["Authentication"])

oauth2_scheme = OAuth2PasswordBearer(tokenUrl="/api/v1/auth/token")

# --- Dependency ---
async def get_current_user(token: Annotated[str, Depends(oauth2_scheme)]):
    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Could not validate credentials",
        headers={"WWW-Authenticate": "Bearer"},
    )
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        username: str = payload.get("sub")
        if username is None:
            raise credentials_exception
    except JWTError:
        raise credentials_exception
        
    # In a real app, fetch user from DB.
    # Logic: DB check always available now with SQLite.
    
    user_data = await db_manager.find_one("users", {"email": username})
    if user_data:
        if "_id" in user_data:
            del user_data["_id"]
        return User(**user_data)
            
    # Fallback for "demo" mode or first run
    if username == "admin@sentinel.com":
        return User(id="0", email="admin@sentinel.com", full_name="Admin User", role="admin")
        
    raise credentials_exception


# --- Routes ---

@router.post("/register", response_model=User)
async def register(user: UserCreate):
    # Check if user exists
    existing_user = await db_manager.find_one("users", {"email": user.email})
    if existing_user:
        raise HTTPException(status_code=400, detail="Email already registered")
        
    hashed_pw = get_password_hash(user.password)
    user_id = str(uuid.uuid4())
    
    db_user = UserInDB(
        **user.dict(),
        id=user_id,
        hashed_password=hashed_pw
    )
    
    await db_manager.insert_one("users", db_user.dict())
    
    return User(**user.dict(), id=user_id)

@router.post("/token", response_model=Token)
async def login_for_access_token(form_data: Annotated[OAuth2PasswordRequestForm, Depends()]):
    user = None
    
    # Check DB
    user_dict = await db_manager.find_one("users", {"email": form_data.username})
    if user_dict:
            # Verify password
            # Note: For MVP quick fix if we don't have UserInDB model handy here
            if not verify_password(form_data.password, user_dict.get("hashed_password", "")):
                raise HTTPException(status_code=401, detail="Incorrect username or password")
            user = User(**user_dict)
    
    # Fallback Default Admin
    if not user and form_data.username == "admin@sentinel.com" and form_data.password == "admin123":
        user = User(id="0", email="admin@sentinel.com", full_name="Admin User", role="admin")
        
    if not user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect username or password",
            headers={"WWW-Authenticate": "Bearer"},
        )
        
    access_token_expires = timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    access_token = create_access_token(
        data={"sub": user.email, "role": user.role}, expires_delta=access_token_expires
    )
    return {"access_token": access_token, "token_type": "bearer"}

@router.get("/me", response_model=User)
async def read_users_me(current_user: Annotated[User, Depends(get_current_user)]):
    return current_user

@router.put("/profile", response_model=User)
async def update_profile(user_update: UserCreate, current_user: Annotated[User, Depends(get_current_user)]):
    """Update user profile"""
    # In a real app we'd validate email uniqueness if changed, etc.
    update_data = user_update.dict(exclude_unset=True)
    if "password" in update_data:
        update_data["hashed_password"] = get_password_hash(update_data.pop("password"))
        
    await db_manager.update_one("users", {"email": current_user.email}, {"$set": update_data})
    
    # Return updated user
    updated_user_dict = await db_manager.find_one("users", {"email": user_update.email or current_user.email})
    if updated_user_dict:
        if "_id" in updated_user_dict:
            del updated_user_dict["_id"]
        return User(**updated_user_dict)
    return current_user
