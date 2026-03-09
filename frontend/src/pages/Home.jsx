import React, { useEffect, useState } from 'react';
import api from '../api';
import { Link } from 'react-router-dom';
import { Star, TrendingUp } from 'lucide-react';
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
      <div className="absolute inset-0 bg-gradient-to-t from-zinc-950 via-zinc-900/55 to-transparent opacity-90 transition-opacity"></div>
      <div className="absolute bottom-0 left-0 w-full p-4">
        <h3 className="line-clamp-1 text-lg font-bold text-white">{movie.title}</h3>
        <p className="mt-1 line-clamp-1 text-xs text-zinc-300">{movie.genres?.replace(/\|/g, ', ')}</p>
      </div>
    </Link>
  );
};

const Home = () => {
  const [trending, setTrending] = useState([]);
  const [topRated, setTopRated] = useState([]);
  const [loading, setLoading] = useState(true);
  const { t } = useLanguage();

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [trendRes, topRes] = await Promise.all([
          api.get('/movies/trending'),
          api.get('/movies/top-rated')
        ]);
        setTrending(trendRes.data);
        setTopRated(topRes.data);
      } catch (err) {
        console.error('Failed to fetch movies', err);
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
      <section className="panel hero-gradient overflow-hidden rounded-3xl p-6 md:p-10">
        <p className="text-sm uppercase tracking-[0.2em] text-zinc-300">{t('homeTagline')}</p>
        <h1 className="section-title mt-3 max-w-3xl text-3xl font-bold text-white md:text-5xl">{t('homeTitle')}</h1>
        <p className="mt-4 max-w-2xl text-zinc-300">{t('homeSubtitle')}</p>
      </section>

      <section>
        <div className="mb-6 flex items-center justify-between border-b border-white/10 pb-2">
          <h2 className="section-title flex items-center gap-2 text-2xl font-bold text-white">
            <TrendingUp className="text-primary" /> {t('homeTrending')}
          </h2>
        </div>
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
          {trending.map((m) => <MovieCard key={m.id} movie={m} />)}
        </div>
      </section>

      <section>
        <div className="mb-6 flex items-center justify-between border-b border-white/10 pb-2">
          <h2 className="section-title flex items-center gap-2 text-2xl font-bold text-white">
            <Star className="text-accent" /> {t('homeTopRated')}
          </h2>
        </div>
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
          {topRated.map((m) => <MovieCard key={m.id} movie={m} />)}
        </div>
      </section>
    </div>
  );
};

export default Home;
