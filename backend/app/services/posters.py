import csv
import os
import base64
from functools import lru_cache
from pathlib import Path

import requests

TMDB_API_KEY = os.getenv("TMDB_API_KEY", "").strip()
TMDB_IMAGE_BASE_URL = os.getenv("TMDB_IMAGE_BASE_URL", "https://image.tmdb.org/t/p/w500")
TMDB_MOVIE_URL = "https://api.themoviedb.org/3/movie/{tmdb_id}"


def _load_tmdb_map() -> dict[int, int]:
    links_path = Path(__file__).resolve().parents[3] / "dataset" / "links.csv"
    mapping: dict[int, int] = {}

    if not links_path.exists():
        return mapping

    with links_path.open("r", encoding="utf-8") as f:
        reader = csv.DictReader(f)
        for row in reader:
            movie_id = row.get("movieId")
            tmdb_id = row.get("tmdbId")
            if not movie_id or not tmdb_id:
                continue
            try:
                mapping[int(movie_id)] = int(float(tmdb_id))
            except (TypeError, ValueError):
                continue

    return mapping


TMDB_ID_BY_MOVIE_ID = _load_tmdb_map()


@lru_cache(maxsize=4096)
def _fetch_tmdb_movie(tmdb_id: int):
    if not TMDB_API_KEY:
        return None

    try:
        resp = requests.get(
            TMDB_MOVIE_URL.format(tmdb_id=tmdb_id),
            params={"api_key": TMDB_API_KEY, "language": "en-US"},
            timeout=4,
        )
        if resp.status_code == 200:
            return resp.json()
    except requests.RequestException:
        return None

    return None


def _placeholder_url(title: str) -> str:
    safe_title = (title or "No Poster").replace("&", "and")[:40]
    svg = (
        "<svg xmlns='http://www.w3.org/2000/svg' width='500' height='750' viewBox='0 0 500 750'>"
        "<defs>"
        "<linearGradient id='g' x1='0' y1='0' x2='1' y2='1'>"
        "<stop offset='0%' stop-color='#111827'/>"
        "<stop offset='100%' stop-color='#1f2937'/>"
        "</linearGradient>"
        "</defs>"
        "<rect width='500' height='750' fill='url(#g)'/>"
        "<text x='50%' y='48%' dominant-baseline='middle' text-anchor='middle' "
        "font-family='Arial, sans-serif' font-size='34' fill='#e5e7eb'>No Poster</text>"
        f"<text x='50%' y='55%' dominant-baseline='middle' text-anchor='middle' "
        f"font-family='Arial, sans-serif' font-size='20' fill='#9ca3af'>{safe_title}</text>"
        "</svg>"
    )
    encoded = base64.b64encode(svg.encode("utf-8")).decode("ascii")
    return f"data:image/svg+xml;base64,{encoded}"


def enrich_movies_with_posters(db, movies):
    should_commit = False

    for movie in movies:
        if movie.poster_url:
            continue

        tmdb_id = TMDB_ID_BY_MOVIE_ID.get(movie.id)
        tmdb_data = _fetch_tmdb_movie(tmdb_id) if tmdb_id else None

        if tmdb_data:
            poster_path = tmdb_data.get("poster_path")
            if poster_path:
                movie.poster_url = f"{TMDB_IMAGE_BASE_URL}{poster_path}"
                should_commit = True

            if not movie.overview and tmdb_data.get("overview"):
                movie.overview = tmdb_data["overview"]
                should_commit = True

            if not movie.year and tmdb_data.get("release_date"):
                release_date = tmdb_data["release_date"]
                try:
                    movie.year = int(release_date[:4])
                    should_commit = True
                except (TypeError, ValueError):
                    pass

        if not movie.poster_url:
            movie.poster_url = _placeholder_url(movie.title)

    if should_commit:
        db.commit()

    return movies
