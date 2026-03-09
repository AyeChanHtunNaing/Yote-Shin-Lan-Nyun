from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
import sys
import os

# Add model path to access the recommender
sys.path.append(os.path.join(os.path.dirname(__file__), "../../../model"))
try:
    from recommender import recommender
except ImportError:
    recommender = None

from ..database import get_db
from ..schemas import schemas
from ..api.deps import get_current_user
from ..models import models
from ..services.posters import enrich_movies_with_posters

router = APIRouter(prefix="/recommendations", tags=["recommendations"])

@router.get("/user", response_model=schemas.RecommendationResponse)
def get_user_recommendations(db: Session = Depends(get_db), current_user: schemas.User = Depends(get_current_user)):
    if not recommender:
        raise HTTPException(status_code=503, detail="Recommendation engine is not available")
        
    recommended_ids = recommender.get_personalized_recommendations(current_user.id)
    if not recommended_ids:
        # Fallback to popular if no recs
        recommended_ids = recommender.popular_movies
        
    if not recommended_ids:
        return {"items": [], "explanation": "We don't have enough data yet."}
        
    movies = db.query(models.Movie).filter(models.Movie.id.in_(recommended_ids)).all()
    movie_dict = {m.id: m for m in movies}
    sorted_movies = [movie_dict[mid] for mid in recommended_ids if mid in movie_dict]
    enrich_movies_with_posters(db, sorted_movies)
    
    return {"items": sorted_movies, "explanation": "Because of your ratings, we think you'll like these:"}

@router.get("/similar/{movie_id}", response_model=schemas.RecommendationResponse)
def get_similar_movies(movie_id: int, db: Session = Depends(get_db)):
    if not recommender:
        raise HTTPException(status_code=503, detail="Recommendation engine is not available")
        
    similar_ids = recommender.get_similar_movies(movie_id)
    if not similar_ids:
        return {"items": [], "explanation": ""}
        
    movies = db.query(models.Movie).filter(models.Movie.id.in_(similar_ids)).all()
    movie_dict = {m.id: m for m in movies}
    sorted_movies = [movie_dict[mid] for mid in similar_ids if mid in movie_dict]
    enrich_movies_with_posters(db, sorted_movies)
    
    return {"items": sorted_movies, "explanation": "Similar to what you are viewing:"}
