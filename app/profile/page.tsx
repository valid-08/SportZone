"use client";
import { User, Shield, Calendar, Star, MapPin, Award, Zap, Trophy, Heart } from 'lucide-react';
import { useGetMeQuery, useGetStadiumsQuery, useGetMyBookingsQuery, useGetMyFavoritesQuery } from '@/lib/api';
import { useAppSelector, useAppDispatch } from '@/lib/hooks';
import { logout } from '@/lib/authSlice';
import LoadingSpinner from '../components/LoadingSpinner';
import Link from 'next/link';
import { useTranslation } from 'react-i18next';

function getLoyaltyInfo(bookingCount: number, t: any) {
  if (bookingCount >= 20) return { level: t('champion'), emoji: '🏆', color: '#f5c518', progress: 100, discount: 20, next: null, need: 0 };
  if (bookingCount >= 10) return { level: t('legend'), emoji: '🔥', color: '#ff6b00', progress: (bookingCount / 20) * 100, discount: 10, next: t('champion'), need: 20 - bookingCount };
  if (bookingCount >= 5)  return { level: t('player'), emoji: '⚽', color: 'var(--primary)', progress: (bookingCount / 10) * 100, discount: 5, next: t('legend'), need: 10 - bookingCount };
  return { level: t('rookie'), emoji: '🌱', color: '#94a3b8', progress: (bookingCount / 5) * 100, discount: 0, next: t('player'), need: 5 - bookingCount };
}

export default function ProfilePage() {
  const { token } = useAppSelector((state) => state.auth);
  const { data: meData, isLoading: meLoading } = useGetMeQuery(undefined, { skip: !token });
  const { data: stadiumsData } = useGetStadiumsQuery();
  const { data: bookingsData } = useGetMyBookingsQuery(undefined, { skip: !token });
  const { data: favsData } = useGetMyFavoritesQuery(undefined, { skip: !token });
  const dispatch = useAppDispatch();
  const { t } = useTranslation();

  const user = meData?.data;
  const allStadiums = stadiumsData?.data || [];
  const bookings = bookingsData?.data || [];
  const favorites = favsData?.data || [];

  const myReviews: any[] = [];
  allStadiums.forEach((s: any) => {
    if (s.reviews) s.reviews.forEach((r: any) => {
      if (r.authorId === user?.id) myReviews.push({ ...r, stadiumName: s.name, stadiumId: s.id });
    });
  });

  const loyalty = getLoyaltyInfo(bookings.length, t);

  if (!token) {
    return (
      <div style={{ padding: '150px 5%', textAlign: 'center' }}>
        <h2>{t('pleaseSignIn')}</h2>
        <Link href="/login" className="btn-primary" style={{ marginTop: '2rem', display: 'inline-block' }}>{t('signIn')}</Link>
      </div>
    );
  }

  if (meLoading) return <LoadingSpinner />;

  return (
    <div style={{ padding: '120px 5% 5rem 5%', maxWidth: '900px', margin: '0 auto' }} className="animate-fade-in">
      
      {/* Profile Header */}
      <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border-color)', borderRadius: '24px', padding: '3rem', marginBottom: '2rem', position: 'relative', overflow: 'hidden' }}>
        <div style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '5px', background: 'linear-gradient(to right, var(--primary), #00ccff)' }}/>
        <div style={{ display: 'flex', alignItems: 'center', gap: '2rem' }}>
          <div style={{ width: '90px', height: '90px', borderRadius: '50%', background: 'linear-gradient(135deg, var(--primary), #00ccff)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '2.5rem', fontWeight: 'bold', color: '#000', flexShrink: 0 }}>
            {user?.username?.charAt(0).toUpperCase()}
          </div>
          <div style={{ flexGrow: 1 }}>
            <h1 style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>{user?.username}</h1>
            <div style={{ display: 'flex', gap: '1.5rem', flexWrap: 'wrap' }}>
              <span style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', color: 'var(--text-muted)' }}>
                <Shield size={16} color="var(--primary)" />
                <span style={{ padding: '0.2rem 0.8rem', borderRadius: '12px', fontSize: '0.85rem', fontWeight: 'bold', background: user?.role === 'OWNER' ? 'rgba(0,255,136,0.15)' : 'rgba(255,255,255,0.1)', color: user?.role === 'OWNER' ? 'var(--primary)' : 'var(--text-main)' }}>
                  {user?.role}
                </span>
              </span>
              <span style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', color: 'var(--text-muted)' }}>
                <Calendar size={16} />
                {t('memberSince')} {new Date(user?.createdAt).toLocaleDateString()}
              </span>
            </div>
          </div>
          <button onClick={() => { dispatch(logout()); window.location.href = '/'; }} className="btn-outline" style={{ color: '#ff3264', borderColor: 'rgba(255,50,100,0.3)' }}>
            {t('logout')}
          </button>
        </div>
      </div>

      {/* LOYALTY CARD */}
      <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border-color)', borderRadius: '20px', padding: '2rem', marginBottom: '2rem', position: 'relative', overflow: 'hidden' }}>
        <div style={{ position: 'absolute', top: 0, left: 0, width: `${loyalty.progress}%`, height: '4px', background: `linear-gradient(to right, ${loyalty.color}, #00ccff)`, transition: 'width 0.5s ease' }}/>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.5rem' }}>
          <h2 style={{ display: 'flex', alignItems: 'center', gap: '0.8rem', margin: 0 }}>
            <Award size={24} color={loyalty.color} />
            {t('loyalty')}
          </h2>
          <span style={{ fontSize: '2rem' }}>{loyalty.emoji}</span>
        </div>
        
        <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem', marginBottom: '1.5rem' }}>
          <div style={{ fontSize: '2.5rem', fontWeight: '800', color: loyalty.color }}>{loyalty.level}</div>
          {loyalty.discount > 0 && (
            <span style={{ padding: '0.4rem 1rem', borderRadius: '20px', background: `rgba(0,255,136,0.1)`, border: '1px solid var(--primary)', color: 'var(--primary)', fontWeight: 'bold', fontSize: '0.85rem' }}>
              {t('discount', { percent: loyalty.discount })}
            </span>
          )}
        </div>

        {/* Progress bar */}
        <div style={{ background: 'rgba(255,255,255,0.05)', borderRadius: '10px', height: '12px', overflow: 'hidden', marginBottom: '0.8rem' }}>
          <div style={{ width: `${loyalty.progress}%`, height: '100%', background: `linear-gradient(90deg, ${loyalty.color}, #00ccff)`, borderRadius: '10px', transition: 'width 0.5s ease' }}/>
        </div>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
          {loyalty.next ? t('nextLevel', { count: loyalty.need, level: loyalty.next }) : t('maxLevel')}
        </p>
      </div>

      {/* Stats Row */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '1rem', marginBottom: '2rem' }}>
        <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border-color)', borderRadius: '16px', padding: '1.5rem', textAlign: 'center' }}>
          <div style={{ fontSize: '2rem', fontWeight: 'bold', color: 'var(--primary)' }}>{bookings.length}</div>
          <div style={{ color: 'var(--text-muted)', marginTop: '0.3rem', fontSize: '0.85rem' }}>{t('totalBookings')}</div>
        </div>
        <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border-color)', borderRadius: '16px', padding: '1.5rem', textAlign: 'center' }}>
          <div style={{ fontSize: '2rem', fontWeight: 'bold', color: '#f5c518' }}>{myReviews.length}</div>
          <div style={{ color: 'var(--text-muted)', marginTop: '0.3rem', fontSize: '0.85rem' }}>{t('totalReviews')}</div>
        </div>
        <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border-color)', borderRadius: '16px', padding: '1.5rem', textAlign: 'center' }}>
          <div style={{ fontSize: '2rem', fontWeight: 'bold', color: '#ff3264' }}>{favorites.length}</div>
          <div style={{ color: 'var(--text-muted)', marginTop: '0.3rem', fontSize: '0.85rem' }}>{t('favorites')}</div>
        </div>
        <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border-color)', borderRadius: '16px', padding: '1.5rem', textAlign: 'center' }}>
          <div style={{ fontSize: '2rem', fontWeight: 'bold' }}>{loyalty.emoji}</div>
          <div style={{ color: loyalty.color, marginTop: '0.3rem', fontSize: '0.85rem', fontWeight: 'bold' }}>{loyalty.level}</div>
        </div>
      </div>

      {/* My Reviews */}
      <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border-color)', borderRadius: '16px', padding: '2rem' }}>
        <h2 style={{ marginBottom: '1.5rem', fontSize: '1.5rem' }}>
          <Star size={20} style={{ display: 'inline', verticalAlign: 'middle', marginRight: '8px', color: '#f5c518' }} />
          {t('reviews')}
        </h2>
        {myReviews.length > 0 ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {myReviews.map((rev: any) => (
              <Link href={`/stadiums/${rev.stadiumId}`} key={rev.id} style={{ textDecoration: 'none', color: 'inherit' }}>
                <div style={{ background: 'rgba(255,255,255,0.02)', padding: '1.5rem', borderRadius: '12px', border: '1px solid var(--border-color)', transition: 'border-color 0.3s', cursor: 'pointer' }}
                  onMouseEnter={e => (e.currentTarget.style.borderColor = 'var(--primary)')}
                  onMouseLeave={e => (e.currentTarget.style.borderColor = 'var(--border-color)')}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                    <strong style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}><MapPin size={16} color="var(--primary)" /> {rev.stadiumName}</strong>
                    <span style={{ color: '#f5c518', fontWeight: 'bold' }}>★ {rev.rating}</span>
                  </div>
                  <p style={{ color: 'var(--text-muted)' }}>{rev.text}</p>
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <p style={{ color: 'var(--text-muted)', fontStyle: 'italic' }}>{t('noReviews')}</p>
        )}
      </div>
    </div>
  );
}
