from pydantic import BaseModel, EmailStr
from typing import Optional, List
from datetime import datetime

class UserBase(BaseModel):
    email: EmailStr
    username: str

class UserCreate(UserBase):
    password: str

class User(UserBase):
    id: int
    created_at: datetime
    
    class Config:
        from_attributes = True

class Token(BaseModel):
    access_token: str
    token_type: str

class TokenData(BaseModel):
    id: Optional[int] = None

class MovieBase(BaseModel):
    title: str
    genres: str
    overview: Optional[str] = None
    poster_url: Optional[str] = None
    year: Optional[int] = None

class Movie(MovieBase):
    id: int
    
    class Config:
        from_attributes = True

class RatingBase(BaseModel):
    movie_id: int
    rating: float

class Rating(RatingBase):
    id: int
    user_id: int
    timestamp: int
    
    class Config:
        from_attributes = True

class WatchlistBase(BaseModel):
    movie_id: int

class Watchlist(WatchlistBase):
    id: int
    user_id: int
    added_at: datetime
    
    class Config:
        from_attributes = True

class RecommendationResponse(BaseModel):
    items: List[Movie]
    explanation: Optional[str] = None
