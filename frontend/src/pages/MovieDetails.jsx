import React, { useEffect, useState, useContext } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../api';
import { AuthContext } from '../context/AuthContext';
import { Star, Bookmark, BookmarkCheck } from 'lucide-react';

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
      <h3 className="text-sm font-bold text-white line-clamp-1">{movie.title}</h3>
    </div>
  </Link>
);

const MovieDetails = () => {
  const { id } = useParams();
  const { token } = useContext(AuthContext);
  const [movie, setMovie] = useState(null);
  const [similar, setSimilar] = useState([]);
  const [inWatchlist, setInWatchlist] = useState(false);
  const [userRating, setUserRating] = useState(0);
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
          // Check watchlist
          const watchRes = await api.get('/movies/user/watchlist');
          const isSaved = watchRes.data.some((m) => m.id === parseInt(id));
          setInWatchlist(isSaved);
        }
      } catch (err) {
        console.error("Failed to fetch movie details", err);
      } finally {
        setLoading(false);
      }
    };
    
    fetchMovieData();
    setUserRating(0); // reset rating UI
  }, [id, token]);

  const toggleWatchlist = async () => {
    if (!token) return alert('Please login first');
    try {
      await api.post(`/movies/${id}/watchlist`);
      setInWatchlist(!inWatchlist);
    } catch (err) {
      console.error(err);
    }
  };

  const handleRate = async (ratingVal) => {
    if (!token) return alert('Please login first');
    try {
      await api.post('/ratings/', { movie_id: parseInt(id), rating: ratingVal });
      setUserRating(ratingVal);
    } catch (err) {
      console.error(err);
    }
  };

  if (loading || !movie) return (
    <div className="flex min-h-[50vh] items-center justify-center">
      <div className="h-10 w-10 animate-spin rounded-full border-4 border-slate-600 border-t-primary"></div>
    </div>
  );

  return (
    <div className="pb-12 space-y-12">
      <div className="flex flex-col md:flex-row gap-8 bg-slate-800 rounded-2xl p-6 md:p-8 border border-slate-700 shadow-2xl">
        <div className="w-full md:w-1/3 lg:w-1/4 shrink-0">
          {movie.poster_url ? (
            <img src={movie.poster_url} alt={movie.title} className="w-full rounded-xl shadow-lg border border-slate-700" />
          ) : (
            <div className="aspect-[2/3] w-full rounded-xl bg-slate-700 flex items-center justify-center border border-slate-600">
              <span className="text-slate-400">No Poster</span>
            </div>
          )}
        </div>
        
        <div className="flex-grow space-y-6">
          <div>
            <h1 className="text-3xl md:text-5xl font-extrabold text-white tracking-tight mb-2">{movie.title}</h1>
            <div className="flex flex-wrap gap-2 text-sm text-slate-300">
              {movie.genres?.split('|').map((g) => (
                <span key={g} className="bg-slate-700 px-3 py-1 rounded-full border border-slate-600">{g}</span>
              ))}
            </div>
          </div>

          <div className="prose prose-invert max-w-none">
            <h3 className="text-xl font-semibold text-slate-200 border-b border-slate-700 pb-2 mb-3">Overview</h3>
            <p className="text-slate-400 leading-relaxed text-lg">
              {movie.overview || "No overview available for this movie."}
            </p>
          </div>
          
          <div className="flex flex-wrap items-center gap-6 pt-6 border-t border-slate-700">
             <button
               onClick={toggleWatchlist}
               className={`flex items-center gap-2 px-6 py-3 rounded-xl font-semibold transition-all ${inWatchlist ? 'bg-slate-700 text-white hover:bg-slate-600' : 'bg-primary text-white hover:bg-blue-600 shadow-lg shadow-blue-500/20'}`}
             >
               {inWatchlist ? <BookmarkCheck size={20} className="text-accent" /> : <Bookmark size={20} />}
               {inWatchlist ? 'In Watchlist' : 'Add to Watchlist'}
             </button>

             <div className="flex items-center gap-4 bg-slate-900/50 p-3 rounded-xl border border-slate-700/50">
               <span className="text-slate-300 font-medium">Your Rating:</span>
               <div className="flex items-center gap-1">
                 {[1, 2, 3, 4, 5].map((star) => (
                   <button key={star} onClick={() => handleRate(star)} className={`transition-transform hover:scale-125 focus:outline-none ${userRating >= star ? 'text-accent' : 'text-slate-600 hover:text-accent/60'}`}>
                     <Star size={24} fill={userRating >= star ? "currentColor" : "none"} />
                   </button>
                 ))}
               </div>
             </div>
          </div>
        </div>
      </div>

      {similar.length > 0 && (
        <section>
          <div className="mb-6 border-b border-slate-800 pb-2">
            <h2 className="flex items-center gap-2 text-2xl font-bold tracking-tight text-white mb-1">
               Similar Movies
            </h2>
            <p className="text-slate-400 text-sm">Because you are viewing {movie.title}</p>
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
