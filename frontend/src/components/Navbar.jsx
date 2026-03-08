import React, { useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { Film, LogOut } from 'lucide-react';

const Navbar = () => {
  const { token, logout } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav className="fixed top-0 w-full bg-slate-800/90 backdrop-blur-md border-b border-slate-700 z-50">
      <div className="container mx-auto px-4 h-16 flex items-center justify-between">
        <Link to="/" className="flex items-center space-x-2 text-primary hover:text-blue-400 transition">
          <Film size={28} />
          <span className="text-xl font-bold tracking-wider text-slate-50">Yote Shin Lan Nyun</span>
        </Link>
        <div className="flex items-center space-x-6">
          <Link to="/" className="text-sm font-medium hover:text-primary transition">Home</Link>
          {token ? (
            <>
              <Link to="/dashboard" className="text-sm font-medium hover:text-primary transition">Dashboard</Link>
              <button onClick={handleLogout} className="flex items-center space-x-1 text-sm font-medium text-red-400 hover:text-red-300 transition">
                <LogOut size={16} />
                <span>Logout</span>
              </button>
            </>
          ) : (
             <>
               <Link to="/login" className="text-sm font-medium hover:text-primary transition">Login</Link>
               <Link to="/register" className="bg-primary text-white px-4 py-2 rounded-md text-sm font-medium hover:bg-blue-600 transition shadow-lg shadow-blue-500/30">Sign Up</Link>
             </>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
