from sqlalchemy.orm import Session
from ..models import models
from ..schemas import schemas
from ..core.security import get_password_hash

def get_user_by_email(db: Session, email: str):
    return db.query(models.User).filter(models.User.email == email).first()

def get_user_by_username(db: Session, username: str):
    return db.query(models.User).filter(models.User.username == username).first()

def create_user(db: Session, user: schemas.UserCreate):
    hashed_password = get_password_hash(user.password)
    db_user = models.User(email=user.email, username=user.username, hashed_password=hashed_password)
    db.add(db_user)
    db.commit()
    db.refresh(db_user)
    return db_user

def get_movies(db: Session, skip: int = 0, limit: int = 100, search: str = None):
    query = db.query(models.Movie)
    if search:
        query = query.filter(models.Movie.title.ilike(f"%{search}%"))
    return query.offset(skip).limit(limit).all()

def get_movie(db: Session, movie_id: int):
    return db.query(models.Movie).filter(models.Movie.id == movie_id).first()

def create_rating(db: Session, rating: schemas.RatingBase, user_id: int):
    # Check if already rated
    db_rating = db.query(models.Rating).filter(
        models.Rating.user_id == user_id, 
        models.Rating.movie_id == rating.movie_id
    ).first()
    
    import time
    current_time = int(time.time())
    
    if db_rating:
        db_rating.rating = rating.rating
        db_rating.timestamp = current_time
    else:
        db_rating = models.Rating(
            user_id=user_id,
            movie_id=rating.movie_id,
            rating=rating.rating,
            timestamp=current_time
        )
        db.add(db_rating)
        
    db.commit()
    db.refresh(db_rating)
    return db_rating

def toggle_watchlist(db: Session, movie_id: int, user_id: int):
    existing = db.query(models.Watchlist).filter(
        models.Watchlist.user_id == user_id,
        models.Watchlist.movie_id == movie_id
    ).first()
    
    if existing:
        db.delete(existing)
        db.commit()
        return {"status": "removed"}
    else:
        new_entry = models.Watchlist(user_id=user_id, movie_id=movie_id)
        db.add(new_entry)
        db.commit()
        return {"status": "added"}

def get_watchlist(db: Session, user_id: int):
    # Join with movie to return movies inside watchlist
    return db.query(models.Movie).join(models.Watchlist).filter(models.Watchlist.user_id == user_id).all()
