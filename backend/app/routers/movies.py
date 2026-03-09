from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from ..database import get_db
from ..schemas import schemas
from ..crud import crud
from ..api.deps import get_current_user
from ..models import models
from ..services.posters import enrich_movies_with_posters

router = APIRouter(prefix="/movies", tags=["movies"])

@router.get("/", response_model=List[schemas.Movie])
def read_movies(skip: int = 0, limit: int = 20, search: str = None, db: Session = Depends(get_db)):
    movies = crud.get_movies(db, skip=skip, limit=limit, search=search)
    return enrich_movies_with_posters(db, movies)

@router.get("/trending", response_model=List[schemas.Movie])
def get_trending_movies(db: Session = Depends(get_db)):
    # Since we don't have real "trending", we can just return most rated movies
    from sqlalchemy import func
    trending_movies = db.query(models.Movie).join(models.Rating).group_by(models.Movie.id).order_by(func.count(models.Rating.id).desc()).limit(10).all()
    if not trending_movies:
        trending_movies = db.query(models.Movie).limit(10).all()
    return enrich_movies_with_posters(db, trending_movies)

@router.get("/top-rated", response_model=List[schemas.Movie])
def get_top_rated_movies(db: Session = Depends(get_db)):
    from sqlalchemy import func
    top_movies = db.query(models.Movie).join(models.Rating).group_by(models.Movie.id).having(func.count(models.Rating.id) > 50).order_by(func.avg(models.Rating.rating).desc()).limit(10).all()
    if not top_movies:
        top_movies = db.query(models.Movie).limit(10).all()
    return enrich_movies_with_posters(db, top_movies)

@router.get("/{movie_id}", response_model=schemas.Movie)
def read_movie(movie_id: int, db: Session = Depends(get_db)):
    movie = crud.get_movie(db, movie_id=movie_id)
    if movie is None:
        raise HTTPException(status_code=404, detail="Movie not found")
    enrich_movies_with_posters(db, [movie])
    return movie

@router.post("/{movie_id}/watchlist")
def toggle_watchlist(movie_id: int, db: Session = Depends(get_db), current_user: schemas.User = Depends(get_current_user)):
    movie = crud.get_movie(db, movie_id=movie_id)
    if not movie:
        raise HTTPException(status_code=404, detail="Movie not found")
    return crud.toggle_watchlist(db=db, movie_id=movie_id, user_id=current_user.id)

@router.get("/user/watchlist", response_model=List[schemas.Movie])
def get_watchlist(db: Session = Depends(get_db), current_user: schemas.User = Depends(get_current_user)):
    watchlist = crud.get_watchlist(db, user_id=current_user.id)
    return enrich_movies_with_posters(db, watchlist)
