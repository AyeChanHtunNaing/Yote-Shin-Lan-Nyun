import React, { useEffect, useState } from 'react';
import api from '../api';
import { Link } from 'react-router-dom';
import { Sparkles, Bookmark } from 'lucide-react';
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
        <h3 className="line-clamp-1 text-lg font-bold text-white">{movie.title}</h3>
        <p className="mt-1 line-clamp-1 text-xs text-zinc-300">{movie.genres?.replace(/\|/g, ', ')}</p>
      </div>
    </Link>
  );
};

const Dashboard = () => {
  const [recommendations, setRecommendations] = useState([]);
  const [explanation, setExplanation] = useState('');
  const [watchlist, setWatchlist] = useState([]);
  const [loading, setLoading] = useState(true);
  const { t } = useLanguage();

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [recRes, watchRes] = await Promise.all([
          api.get('/recommendations/user'),
          api.get('/movies/user/watchlist')
        ]);
        setRecommendations(recRes.data.items || []);
        setExplanation(recRes.data.explanation || '');
        setWatchlist(watchRes.data || []);
      } catch (err) {
        console.error('Failed to fetch dashboard data', err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  if (loading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-zinc-700 border-t-primary"></div>
      </div>
    );
  }

  return (
    <div className="space-y-12 pb-12">
      <section>
        <div className="mb-6 border-b border-white/10 pb-2">
          <h2 className="section-title mb-1 flex items-center gap-2 text-2xl font-bold text-white">
            <Sparkles className="text-accent" /> {t('dashRecommended')}
          </h2>
          {explanation && <p className="text-sm text-zinc-400">{explanation}</p>}
        </div>
        {recommendations.length > 0 ? (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
            {recommendations.map((m) => <MovieCard key={m.id} movie={m} />)}
          </div>
        ) : (
          <div className="panel rounded-2xl p-8 text-center text-zinc-300">{t('dashNoRec')}</div>
        )}
      </section>

      <section>
        <div className="mb-6 border-b border-white/10 pb-2">
          <h2 className="section-title flex items-center gap-2 text-2xl font-bold text-white">
            <Bookmark className="text-primary" /> {t('dashWatchlist')}
          </h2>
        </div>
        {watchlist.length > 0 ? (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
            {watchlist.map((m) => <MovieCard key={m.id} movie={m} />)}
          </div>
        ) : (
          <div className="panel rounded-2xl p-8 text-center text-zinc-300">{t('dashNoWatchlist')}</div>
        )}
      </section>
    </div>
  );
};

export default Dashboard;
