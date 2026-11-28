import logging
from contextlib import asynccontextmanager

from fastapi import FastAPI, Request
from fastapi.exceptions import RequestValidationError
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from fastapi.staticfiles import StaticFiles

# config must be imported before anything that reads env vars at import time
# (utils/auth.py reads SECRET_KEY). It also loads .env via load_dotenv().
from config import APP_ENV, CORS_ORIGINS
from paths import PUBLIC_UPLOAD_DIR, create_directories

from models.database import init_database
from routers import analytics, auth, manual, notifications, profile, session, simulate, support

logger = logging.getLogger(__name__)



# --- CORS -------------------------------------------------------------------
# CORS_ORIGINS must be set in production. In development the env var may be
# omitted and the default localhost list is used.  Entries are trimmed and
# empty strings are dropped.

# --- FastAPI app ------------------------------------------------------------
@asynccontextmanager
async def lifespan(app: FastAPI):
    create_directories()
    init_database()
    yield


# Disable interactive docs in production - they expose the full API surface.
if APP_ENV != "development":
    app = FastAPI(docs_url=None, redoc_url=None, openapi_url=None, lifespan=lifespan)
else:
    app = FastAPI(lifespan=lifespan)

app.mount("/static", StaticFiles(directory=PUBLIC_UPLOAD_DIR, check_dir=False), name="static")

# Auth uses a Bearer header, not cookies, so credentials are not needed.
app.add_middleware(
    CORSMiddleware,
    allow_origins=CORS_ORIGINS,
    allow_credentials=False,
    allow_methods=["GET", "POST", "PATCH"],
    allow_headers=["Authorization", "Content-Type"],
)


# --- Security headers -------------------------------------------------------
# Registered AFTER CORS so it is the outermost middleware and also covers
# CORS preflight responses.
@app.middleware("http")
async def security_headers(request: Request, call_next):
    response = await call_next(request)
    response.headers["X-Content-Type-Options"] = "nosniff"
    response.headers["X-Frame-Options"] = "DENY"
    response.headers["Referrer-Policy"] = "no-referrer"
    if APP_ENV == "production":
        response.headers["Strict-Transport-Security"] = "max-age=31536000"
    return response


app.include_router(session.router)
app.include_router(simulate.router)
app.include_router(auth.router)
app.include_router(profile.router)
app.include_router(support.router)
app.include_router(notifications.router)
app.include_router(analytics.router)
app.include_router(manual.router)


# --- Validation errors ------------------------------------------------------
# FastAPI's default 422 echoes the whole request body in "input" (including
# passwords). Return only the location and message.
@app.exception_handler(RequestValidationError)
async def validation_exception_handler(request: Request, exc: RequestValidationError):
    return JSONResponse(
        status_code=422,
        content={"detail": [{"loc": e["loc"], "msg": e["msg"]} for e in exc.errors()]},
    )


# --- Global 500 handler -----------------------------------------------------
# Returns a generic message to clients; full traceback goes to server logs only.
@app.exception_handler(Exception)
async def unhandled_exception_handler(request: Request, exc: Exception):
    logger.exception("Unhandled server error on %s %s", request.method, request.url.path)
    return JSONResponse(
        status_code=500,
        content={"detail": "An unexpected error occurred. Please try again later."},
    )


@app.get("/")
def root():
    return {"message": "Backend is running"}


@app.api_route("/health", methods=["GET", "HEAD"])
def health():
    return {"status": "ok"}
