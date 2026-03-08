import pandas as pd
from sqlalchemy.orm import Session
from app.database import engine, Base, SessionLocal
from app.models import models
import os
import sys

def seed_db():
    print("Creating tables...")
    Base.metadata.create_all(bind=engine)
    
    db = SessionLocal()
    
    # Check if already seeded
    if db.query(models.Movie).first():
        print("Database already seeded.")
        return
        
    dataset_path = os.path.join(os.path.dirname(__file__), "../dataset")
    movies_path = os.path.join(dataset_path, "movies.csv")
    
    if not os.path.exists(movies_path):
        print(f"Dataset not found at {movies_path}. Please run download script.")
        return
        
    print("Loading movies...")
    movies_df = pd.read_csv(movies_path)
    
    movie_objects = []
    for _, row in movies_df.iterrows():
        movie = models.Movie(
            id=row['movieId'],
            title=row['title'],
            genres=row['genres'].replace('|', ', ')
        )
        movie_objects.append(movie)
        
    db.bulk_save_objects(movie_objects)
    db.commit()
    print(f"Seeded {len(movie_objects)} movies successfully.")
    
if __name__ == "__main__":
    # Ensure current directory is in path for imports
    sys.path.append(os.path.dirname(os.path.abspath(__file__)))
    seed_db()
