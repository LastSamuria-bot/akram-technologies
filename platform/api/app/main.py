import os

from dotenv import load_dotenv
from fastapi import Depends, FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.auth import get_current_user

load_dotenv()

app = FastAPI(
    title="AKRAM TECHNOLOGIES API",
    version="0.1.0",
    description="Shared API foundation for AkramSite AI, AkramShield AI and AkramBook AI.",
)

web_origin = os.getenv("WEB_ORIGIN", "http://localhost:3000")
app.add_middleware(
    CORSMiddleware,
    allow_origins=[origin.strip() for origin in web_origin.split(",") if origin.strip()],
    allow_credentials=True,
    allow_methods=["GET", "POST", "PUT", "PATCH", "DELETE"],
    allow_headers=["Authorization", "Content-Type", "X-Request-ID"],
)


@app.get("/health", tags=["operations"])
async def health():
    return {"status": "ok", "service": "akram-platform-api", "version": "0.1.0"}


@app.get("/v1/me", tags=["identity"])
async def get_me(user=Depends(get_current_user)):
    """Return the identity validated by Supabase Auth.

    Workspace membership and role authorization will be added after the
    database schema and Row-Level Security policies have been reviewed.
    """
    return {"id": user.id, "email": user.email}
