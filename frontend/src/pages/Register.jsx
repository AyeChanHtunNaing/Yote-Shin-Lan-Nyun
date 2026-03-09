import React, { useState, useContext } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';

const Register = () => {
  const [email, setEmail] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { register, login } = useContext(AuthContext);
  const { t } = useLanguage();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError('');
    try {
      await register(username, email, password);
      await login(username, password);
      navigate('/');
    } catch (err) {
      setError(err.response?.data?.detail || t('registerFailed'));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-[80vh] items-center justify-center">
      <div className="panel w-full max-w-md rounded-2xl p-8 shadow-2xl">
        <div className="mb-8 text-center">
          <h2 className="section-title mb-2 text-3xl font-bold text-white">{t('registerTitle')}</h2>
          <p className="text-zinc-400">{t('registerSubtitle')}</p>
        </div>
        {error && <div className="mb-4 rounded border border-rose-500/50 bg-rose-500/10 p-3 text-center text-sm text-rose-300">{error}</div>}
        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="mb-1 block text-sm font-medium text-zinc-300">{t('registerEmailLabel')}</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="input-brand w-full rounded-lg px-4 py-3 text-white transition-all"
              required
              placeholder={t('registerEmailPlaceholder')}
            />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-zinc-300">{t('registerUsernameLabel')}</label>
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="input-brand w-full rounded-lg px-4 py-3 text-white transition-all"
              required
              placeholder={t('registerUsernamePlaceholder')}
            />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-zinc-300">{t('registerPasswordLabel')}</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="input-brand w-full rounded-lg px-4 py-3 text-white transition-all"
              required
              placeholder={t('registerPasswordPlaceholder')}
            />
          </div>
          <button
            type="submit"
            disabled={isSubmitting}
            className="btn-brand flex w-full items-center justify-center rounded-lg px-4 py-3 font-semibold text-white transition disabled:opacity-70"
          >
            {isSubmitting ? (
              <span className="h-5 w-5 animate-spin rounded-full border-2 border-white/30 border-t-white"></span>
            ) : (
              t('registerSubmit')
            )}
          </button>
        </form>
        <p className="mt-6 text-center text-sm text-zinc-400">
          {t('registerAlready')}
          <Link to="/login" className="ml-1 text-primary transition hover:text-orange-300">{t('registerLogIn')}</Link>
        </p>
      </div>
    </div>
  );
};

export default Register;
