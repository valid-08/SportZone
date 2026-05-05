"use client";
import Link from 'next/link';
import { Heart, MapPin, Star, Trash2, Maximize } from 'lucide-react';
import { useGetMyFavoritesQuery, useToggleFavoriteMutation } from '@/lib/api';
import LoadingSpinner from '../components/LoadingSpinner';
import { useTranslation } from 'react-i18next';

export default function FavoritesPage() {
  const { data, isLoading } = useGetMyFavoritesQuery();
  const [toggleFav] = useToggleFavoriteMutation();
  const { t } = useTranslation();

  const favorites = data?.data || [];

  const handleRemove = async (stadiumId: string) => {
    await toggleFav({ stadiumId });
  };

  if (isLoading) return <LoadingSpinner />;

  return (
    <div style={{ paddingTop: '100px', minHeight: '100vh', padding: '100px 5% 3rem' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '2rem' }}>
        <Heart size={32} color="#ff3264" fill="#ff3264" />
        <h1 style={{ fontSize: '2.5rem' }}>{t('myFavorites')}</h1>
      </div>

      {favorites.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '4rem 2rem', background: 'var(--bg-card)', borderRadius: '20px', border: '1px solid var(--border-color)' }}>
          <Heart size={64} color="var(--text-muted)" style={{ marginBottom: '1rem', opacity: 0.3 }} />
          <p style={{ color: 'var(--text-muted)', fontSize: '1.2rem' }}>{t('noFavorites')}</p>
          <Link href="/stadiums" className="btn-primary" style={{ display: 'inline-block', marginTop: '1.5rem' }}>{t('findPitch')}</Link>
        </div>
      ) : (
        <div className="grid">
          {favorites.map((fav: any) => {
            const stadium = fav.stadium;
            return (
              <div key={fav.id} className="card stadium-card" style={{ position: 'relative' }}>
                {/* Remove button */}
                <button 
                  onClick={() => handleRemove(fav.stadiumId)}
                  style={{
                    position: 'absolute', top: '12px', right: '12px', zIndex: 10,
                    background: 'rgba(255,50,100,0.9)', border: 'none', borderRadius: '50%',
                    width: '36px', height: '36px', cursor: 'pointer',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    boxShadow: '0 4px 15px rgba(255,50,100,0.4)'
                  }}
                >
                  <Trash2 size={16} color="white" />
                </button>

                <Link href={`/stadiums/${fav.stadiumId}`} style={{ textDecoration: 'none', color: 'inherit' }}>
                  <div className="stadium-image-wrapper">
                    <img src={stadium.photos?.[0] || "/bg.png"} alt={stadium.name} className="stadium-image" style={{ width: '100%', height: '220px', objectFit: 'cover', borderRadius: '16px' }} />
                  </div>
                  <div style={{ padding: '1.5rem' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                      <h3 style={{ margin: 0 }}>{stadium.name}</h3>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.3rem', color: '#f5c518', fontWeight: 'bold' }}>
                        <Star size={16} fill="#f5c518" />{stadium.rating?.toFixed(1) || 'New'}
                      </div>
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem', color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: '1rem' }}>
                      <span style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}><MapPin size={14} color="var(--primary)" /> {stadium.address}</span>
                      <span style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}><Maximize size={14} color="var(--primary)" /> {stadium.length}x{stadium.width}m</span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: '1rem', borderTop: '1px solid var(--border-color)' }}>
                      <div style={{ fontSize: '1.2rem', fontWeight: 'bold' }}>{stadium.price} <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{t('perHour')}</span></div>
                      <span className="btn-primary" style={{ padding: '0.5rem 1rem', fontSize: '0.85rem', borderRadius: '8px' }}>{t('viewDetails')}</span>
                    </div>
                  </div>
                </Link>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
