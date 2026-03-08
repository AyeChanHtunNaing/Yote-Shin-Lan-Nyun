from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from .database import engine, Base
from .routers import auth, movies, ratings, recommendations

# Create database tables
Base.metadata.create_all(bind=engine)

app = FastAPI(title="Yote Shin Lan Nyun API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], # For dev, update in production
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router, prefix="/api")
app.include_router(movies.router, prefix="/api")
app.include_router(ratings.router, prefix="/api")
app.include_router(recommendations.router, prefix="/api")

@app.get("/")
def root():
    return {"message": "Welcome to the Yote Shin Lan Nyun Backend API"}
