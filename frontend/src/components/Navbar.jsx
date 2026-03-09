import React, { useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { Clapperboard, LogOut } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

const Navbar = () => {
  const { token, logout } = useContext(AuthContext);
  const { language, setLanguage, t } = useLanguage();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav className="fixed inset-x-0 top-0 z-50 px-4 pt-4 md:px-8">
      <div className="panel mx-auto flex h-auto max-w-7xl flex-wrap items-center justify-between gap-4 rounded-2xl px-4 py-3 md:h-16 md:py-0 md:px-6">
        <Link to="/" className="flex items-center gap-2 text-primary transition hover:text-orange-300">
          <Clapperboard size={24} />
          <span className="brand-wordmark text-lg font-bold text-zinc-100 md:text-xl">{t('brand')}</span>
        </Link>

        <div className="flex items-center gap-2 md:gap-4">
          <button
            onClick={() => setLanguage(language === 'en' ? 'my' : 'en')}
            className="rounded-lg border border-white/15 px-2 py-1 text-xs font-semibold text-zinc-200 hover:border-primary"
            aria-label="Switch language"
          >
            {language === 'en' ? t('langMyanmar') : t('langEnglish')}
          </button>

          <Link to="/" className="text-sm font-medium text-zinc-300 transition hover:text-primary">{t('navDiscover')}</Link>
          {token ? (
            <>
              <Link to="/dashboard" className="text-sm font-medium text-zinc-300 transition hover:text-primary">{t('navMyMix')}</Link>
              <button onClick={handleLogout} className="flex items-center gap-1 text-sm font-medium text-rose-300 transition hover:text-rose-200">
                <LogOut size={16} />
                <span>{t('navLogout')}</span>
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="text-sm font-medium text-zinc-300 transition hover:text-primary">{t('navLogin')}</Link>
              <Link to="/register" className="btn-brand rounded-lg px-4 py-2 text-sm font-semibold text-white transition">{t('navGetStarted')}</Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
