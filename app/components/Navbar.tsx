"use client";
import Link from 'next/link';
import { Trophy } from 'lucide-react';
import { useAppSelector, useAppDispatch } from '@/lib/hooks';
import { logout } from '@/lib/authSlice';
import { useTranslation } from 'react-i18next';

const languages = [
  { code: 'en', label: 'EN' },
  { code: 'ru', label: 'RU' },
  { code: 'tj', label: 'TJ' },
];

export default function Navbar() {
  const { role, token } = useAppSelector((state) => state.auth);
  const dispatch = useAppDispatch();
  const { t, i18n } = useTranslation();

  const changeLang = (lng: string) => {
    i18n.changeLanguage(lng);
  };

  return (
    <nav className="navbar">
      <Link href="/" className="nav-brand">
        <Trophy color="#00ff88" size={28} />
        <span>Dushanbe</span>Stadiums
      </Link>
      <div className="nav-links">
        <Link href="/" className="nav-link">{t('home')}</Link>
        <Link href="/stadiums" className="nav-link">{t('stadiums')}</Link>
        {role === 'OWNER' && (
          <Link href="/admin" className="nav-link" style={{ color: 'var(--primary)', fontWeight: 'bold' }}>{t('myStadiums')}</Link>
        )}
        
        {token && (
          <Link href="/favorites" className="nav-link" style={{ color: '#ff3264' }}>❤ {t('favorites')}</Link>
        )}

        {/* Language Switcher */}
        <div className="lang-switcher">
          {languages.map(lang => (
            <button
              key={lang.code}
              onClick={() => changeLang(lang.code)}
              className={`lang-btn ${i18n.language === lang.code ? 'active' : ''}`}
              title={lang.label}
            >
              {lang.label}
            </button>
          ))}
        </div>
        
        {token ? (
          <>
            <Link href="/profile" className="nav-link">{t('profile')}</Link>
            <button 
              onClick={() => {
                dispatch(logout());
                window.location.href = '/';
              }} 
              className="btn-outline" 
              style={{ padding: '0.5rem 1rem' }}
            >
              {t('logout')}
            </button>
          </>
        ) : (
          <>
            <Link href="/login" className="btn-outline">{t('signIn')}</Link>
            <Link href="/register" className="btn-primary">{t('register')}</Link>
          </>
        )}
      </div>
    </nav>
  );
}
