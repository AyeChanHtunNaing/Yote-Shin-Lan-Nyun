from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from ..database import get_db
from ..schemas import schemas
from ..crud import crud
from ..api.deps import get_current_user

router = APIRouter(prefix="/ratings", tags=["ratings"])

@router.post("/", response_model=schemas.Rating)
def rate_movie(rating: schemas.RatingBase, db: Session = Depends(get_db), current_user: schemas.User = Depends(get_current_user)):
    return crud.create_rating(db=db, rating=rating, user_id=current_user.id)
