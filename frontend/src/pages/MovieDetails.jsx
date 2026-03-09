import React, { useEffect, useState, useContext } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../api';
import { AuthContext } from '../context/AuthContext';
import { Star, Bookmark, BookmarkCheck } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

const MovieCard = ({ movie }) => {
  const { t } = useLanguage();
  const [imgError, setImgError] = useState(false);

  return (
    <Link to={`/movies/${movie.id}`} className="movie-card group relative block overflow-hidden rounded-2xl transition-all hover:-translate-y-1 hover:shadow-2xl hover:shadow-primary/20">
      <div className="aspect-[2/3] w-full bg-zinc-800">
        {movie.poster_url && !imgError ? (
          <img
            src={movie.poster_url}
            alt={movie.title}
            onError={() => setImgError(true)}
            className="h-full w-full object-cover transition-transform group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-zinc-800 to-zinc-900 p-4 text-center text-zinc-400">
            <span className="font-medium text-zinc-300">{t('noPoster')}</span>
          </div>
        )}
      </div>
      <div className="absolute inset-0 bg-gradient-to-t from-zinc-950 via-zinc-900/55 to-transparent opacity-90"></div>
      <div className="absolute bottom-0 left-0 w-full p-4">
        <h3 className="line-clamp-1 text-sm font-bold text-white">{movie.title}</h3>
      </div>
    </Link>
  );
};

const MovieDetails = () => {
  const { id } = useParams();
  const { token } = useContext(AuthContext);
  const { t } = useLanguage();
  const [movie, setMovie] = useState(null);
  const [similar, setSimilar] = useState([]);
  const [inWatchlist, setInWatchlist] = useState(false);
  const [userRating, setUserRating] = useState(0);
  const [detailImgError, setDetailImgError] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchMovieData = async () => {
      setLoading(true);
      try {
        const [movieRes, similarRes] = await Promise.all([
          api.get(`/movies/${id}`),
          api.get(`/recommendations/similar/${id}`)
        ]);
        setMovie(movieRes.data);
        setSimilar(similarRes.data.items || []);

        if (token) {
          const watchRes = await api.get('/movies/user/watchlist');
          const isSaved = watchRes.data.some((m) => m.id === parseInt(id, 10));
          setInWatchlist(isSaved);
        }
      } catch (err) {
        console.error('Failed to fetch movie details', err);
      } finally {
        setLoading(false);
      }
    };

    fetchMovieData();
    setUserRating(0);
    setDetailImgError(false);
  }, [id, token]);

  const toggleWatchlist = async () => {
    if (!token) return alert(t('detailsLoginFirst'));
    try {
      await api.post(`/movies/${id}/watchlist`);
      setInWatchlist(!inWatchlist);
    } catch (err) {
      console.error(err);
    }
  };

  const handleRate = async (ratingVal) => {
    if (!token) return alert(t('detailsLoginFirst'));
    try {
      await api.post('/ratings/', { movie_id: parseInt(id, 10), rating: ratingVal });
      setUserRating(ratingVal);
    } catch (err) {
      console.error(err);
    }
  };

  if (loading || !movie) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-zinc-700 border-t-primary"></div>
      </div>
    );
  }

  return (
    <div className="space-y-12 pb-12">
      <div className="panel grid gap-8 rounded-3xl p-6 shadow-2xl md:grid-cols-[280px_1fr] md:p-8">
        <div className="shrink-0">
          {movie.poster_url && !detailImgError ? (
            <img
              src={movie.poster_url}
              alt={movie.title}
              onError={() => setDetailImgError(true)}
              className="w-full rounded-xl border border-white/10 shadow-lg"
            />
          ) : (
            <div className="flex aspect-[2/3] w-full items-center justify-center rounded-xl border border-white/10 bg-zinc-800">
              <span className="text-zinc-400">{t('noPoster')}</span>
            </div>
          )}
        </div>

        <div className="space-y-6">
          <div>
            <h1 className="section-title mb-2 text-3xl font-extrabold tracking-tight text-white md:text-5xl">{movie.title}</h1>
            <div className="flex flex-wrap gap-2 text-sm text-zinc-300">
              {movie.genres?.split('|').map((g) => (
                <span key={g} className="rounded-full border border-white/10 bg-zinc-800/80 px-3 py-1">{g}</span>
              ))}
            </div>
          </div>

          <div className="max-w-none">
            <h3 className="mb-3 border-b border-white/10 pb-2 text-xl font-semibold text-zinc-100">{t('detailsOverview')}</h3>
            <p className="text-lg leading-relaxed text-zinc-300">
              {movie.overview || t('detailsNoOverview')}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-6 border-t border-white/10 pt-6">
            <button
              onClick={toggleWatchlist}
              className={`flex items-center gap-2 rounded-xl px-6 py-3 font-semibold transition-all ${inWatchlist ? 'bg-zinc-700 text-white hover:bg-zinc-600' : 'btn-brand text-white'}`}
            >
              {inWatchlist ? <BookmarkCheck size={20} className="text-accent" /> : <Bookmark size={20} />}
              {inWatchlist ? t('detailsInWatchlist') : t('detailsAddWatchlist')}
            </button>

            <div className="flex items-center gap-4 rounded-xl border border-white/10 bg-zinc-900/60 p-3">
              <span className="font-medium text-zinc-300">{t('detailsYourRating')}</span>
              <div className="flex items-center gap-1">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button key={star} onClick={() => handleRate(star)} className={`transition-transform hover:scale-125 focus:outline-none ${userRating >= star ? 'text-accent' : 'text-zinc-600 hover:text-accent/60'}`}>
                    <Star size={24} fill={userRating >= star ? 'currentColor' : 'none'} />
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {similar.length > 0 && (
        <section>
          <div className="mb-6 border-b border-white/10 pb-2">
            <h2 className="section-title mb-1 flex items-center gap-2 text-2xl font-bold text-white">{t('detailsSimilar')}</h2>
            <p className="text-sm text-zinc-400">{t('detailsBecauseViewing', { title: movie.title })}</p>
          </div>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-7 xl:grid-cols-8">
            {similar.slice(0, 8).map((m) => <MovieCard key={m.id} movie={m} />)}
          </div>
        </section>
      )}
    </div>
  );
};

export default MovieDetails;
