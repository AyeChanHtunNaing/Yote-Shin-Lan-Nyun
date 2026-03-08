import React, { useEffect, useState } from 'react';
import api from '../api';
import { Link } from 'react-router-dom';
import { Sparkles, Bookmark } from 'lucide-react';

const MovieCard = ({ movie }) => (
  <Link to={`/movies/${movie.id}`} className="group relative block overflow-hidden rounded-xl bg-slate-800 transition-all hover:-translate-y-1 hover:shadow-xl hover:shadow-primary/20">
    <div className="aspect-[2/3] w-full bg-slate-700">
      {movie.poster_url ? (
        <img src={movie.poster_url} alt={movie.title} className="h-full w-full object-cover transition-transform group-hover:scale-105" />
      ) : (
        <div className="flex h-full w-full items-center justify-center p-4 text-center text-slate-400 bg-gradient-to-br from-slate-700 to-slate-800">
          <span className="font-medium text-slate-300">No Image</span>
        </div>
      )}
    </div>
    <div className="absolute inset-0 bg-gradient-to-t from-slate-900 via-slate-900/40 to-transparent opacity-90 transition-opacity"></div>
    <div className="absolute bottom-0 left-0 p-4 w-full">
      <h3 className="text-lg font-bold text-white line-clamp-1">{movie.title}</h3>
      <p className="mt-1 text-xs text-slate-300 line-clamp-1">{movie.genres?.replace(/\|/g, ', ')}</p>
    </div>
  </Link>
);

const Dashboard = () => {
  const [recommendations, setRecommendations] = useState([]);
  const [explanation, setExplanation] = useState('');
  const [watchlist, setWatchlist] = useState([]);
  const [loading, setLoading] = useState(true);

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
        console.error("Failed to fetch dashboard data", err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  if (loading) return (
    <div className="flex min-h-[50vh] items-center justify-center">
      <div className="h-10 w-10 animate-spin rounded-full border-4 border-slate-600 border-t-primary"></div>
    </div>
  );

  return (
    <div className="space-y-12 pb-12">
      <section>
        <div className="mb-6 border-b border-slate-800 pb-2">
          <h2 className="flex items-center gap-2 text-2xl font-bold tracking-tight text-white mb-1">
             <Sparkles className="text-accent" /> Recommended for You
          </h2>
          {explanation && <p className="text-slate-400 text-sm">{explanation}</p>}
        </div>
        {recommendations.length > 0 ? (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
            {recommendations.map((m) => <MovieCard key={m.id} movie={m} />)}
          </div>
        ) : (
          <div className="text-slate-400 p-8 text-center bg-slate-800/30 rounded-xl border border-slate-800">
            Rate more movies to get personalized recommendations!
          </div>
        )}
      </section>

      <section>
        <div className="mb-6 flex items-center justify-between border-b border-slate-800 pb-2">
          <h2 className="flex items-center gap-2 text-2xl font-bold tracking-tight text-white">
            <Bookmark className="text-primary" /> Your Watchlist
          </h2>
        </div>
        {watchlist.length > 0 ? (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
            {watchlist.map((m) => <MovieCard key={m.id} movie={m} />)}
          </div>
        ) : (
          <div className="text-slate-400 p-8 text-center bg-slate-800/30 rounded-xl border border-slate-800">
            Your watchlist is empty. Explore movies and save them for later!
          </div>
        )}
      </section>
    </div>
  );
};

export default Dashboard;
