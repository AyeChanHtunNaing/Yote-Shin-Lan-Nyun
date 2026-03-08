# Yote Shin Lan Nyun

A full-stack movie recommendation system built with FastAPI, React, and Python Machine Learning libraries (scikit-learn). It features a hybrid recommendation engine combining content-based filtering (TF-IDF & Cosine Similarity) and collaborative filtering (TruncatedSVD).

## Features
- **Hybrid Recommendations**: Get personalized movie suggestions based on user ratings.
- **Similar Movies**: Discover content similar to what you're currently viewing using cosine similarity.
- **Watchlist & Ratings**: Save movies and rate them, feeding the recommendation engine.
- **Responsive UI**: Modern interface built with React and Tailwind CSS.
- **Authentication**: JWT-based login and registration.

## Project Structure
- `backend/`: FastAPI application, JWT Authentication, and PostgreSQL/SQLite setup.
- `frontend/`: React + Vite application with Tailwind stying.
- `dataset/`: Contains MovieLens `ml-latest-small` dataset.
- `model/`: Machine learning training scripts and artifacts.

## Prerequisites
- Node.js (v18+)
- Python (3.9+)

## Setup Instructions

### 1. Backend & ML Setup
```bash
# Create a virtual environment
python3 -m venv venv
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# Download and prepare the dataset
cd dataset
curl -sO https://files.grouplens.org/datasets/movielens/ml-latest-small.zip
unzip -oq ml-latest-small.zip
mv ml-latest-small/* .
rmdir ml-latest-small
rm ml-latest-small.zip
cd ..

# Train the Machine Learning models
python model/train_model.py

# Seed the database
python backend/seed.py

# Run the backend server
uvicorn backend.app.main:app --reload --port 8000
# The API will be available at http://localhost:8000
```

### 2. Frontend Setup
```bash
cd frontend
npm install

# Start the frontend dev server
npm run dev
# The UI will be available at http://localhost:5173
```

## Environment Variables
See `.env.example` in the root folder. By default, it uses SQLite if `DATABASE_URL` is omitted. For PostgreSQL, create a `.env` file containing:
```
DATABASE_URL=postgresql://user:password@localhost:5432/movie_recommender
SECRET_KEY=yoursecretkey
```
