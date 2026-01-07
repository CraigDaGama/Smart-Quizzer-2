from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from routers import extract, generate
import os
from dotenv import load_dotenv

load_dotenv()

app = FastAPI(title="Smart Quizzer 2 API")

# CORS
origins = [
    "http://localhost:5173",  # Vite default port
    "http://127.0.0.1:5173",
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include Routers
app.include_router(extract.router, prefix="/api/extract", tags=["Extraction"])
app.include_router(generate.router, prefix="/api/generate", tags=["Generation"])

@app.get("/")
def read_root():
    return {"status": "ok", "message": "Smart Quizzer 2 Backend Running"}
