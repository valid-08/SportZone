"use client";
import Link from "next/link";
import { MapPin, Maximize, Star } from "lucide-react";
import LoadingSpinner from "./components/LoadingSpinner";
import { useGetStadiumsQuery } from '@/lib/api';
import { useTranslation } from 'react-i18next';

export default function Home() {
  const { data, isLoading } = useGetStadiumsQuery();
  const stadiums = [...(data?.data || [])].sort((a: any, b: any) => (b.rating || 0) - (a.rating || 0)).slice(0, 5);
  const { t } = useTranslation();

  return (
    <main>
      <section className="hero">
        <div className="hero-bg">
          <img src="/bg.png" alt="Stadium background" />
        </div>
        <div className="hero-content animate-fade-in">
          <h1>{t('heroTitle')} <span>{t('heroHighlight')}</span></h1>
          <p className="delay-1 animate-fade-in">{t('heroSubtitle')}</p>
          <div className="hero-actions delay-2 animate-fade-in">
            <Link href="/stadiums" className="btn-primary">{t('findPitch')}</Link>
            <Link href="/login" className="btn-outline">{t('ownerPortal')}</Link>
          </div>
        </div>
      </section>

      <section id="stadiums" style={{ padding: '5rem 5%' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: '3rem' }}>
          <div>
            <h2 style={{ fontSize: '2.5rem', marginBottom: '0.5rem' }}>{t('topRated')}</h2>
            <p style={{ color: 'var(--text-muted)' }}>{t('topRatedDesc')}</p>
          </div>
          <Link href="/stadiums" className="btn-outline">{t('viewAll')}</Link>
        </div>

        {isLoading ? (
          <LoadingSpinner />
        ) : (
          <div className="grid">
            {stadiums.map((stadium: any) => (
              <Link href={`/stadiums/${stadium.id}`} key={stadium.id} style={{ textDecoration: 'none', color: 'inherit' }}>
                <div className="card stadium-card">
                  <div className="stadium-image-wrapper">
                    <img src={stadium.photos?.[0] || "/bg.png"} alt="Stadium" className="stadium-image" style={{ width: '100%', height: '220px', objectFit: 'cover', borderRadius: '16px' }} />
                    <div className="stadium-status free" style={{ position: 'absolute', top: '10px', right: '10px', background: 'var(--glass-bg)', padding: '5px 15px', borderRadius: '20px', fontSize: '0.8rem', fontWeight: 'bold', backdropFilter: 'blur(10px)', color: 'var(--primary)' }}>
                      {stadium.is_indoor ? t('indoor') : t('outdoor')}
                    </div>
                  </div>
                  <div className="stadium-info" style={{ padding: '1.5rem' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                      <h3 style={{ fontSize: '1.3rem', margin: 0 }}>{stadium.name}</h3>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.2rem', color: '#f5c518', fontWeight: 'bold' }}>
                        <Star size={16} fill="#f5c518" />{stadium.rating ? stadium.rating.toFixed(1) : 'New'}
                      </div>
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', marginBottom: '1.5rem', color: 'var(--text-muted)', fontSize: '0.9rem' }}>
                      <span style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}><MapPin size={16} color="var(--primary)" /> {stadium.address}</span>
                      <span style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}><Maximize size={16} color="var(--primary)" /> {stadium.length}x{stadium.width}m</span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: '1rem', borderTop: '1px solid var(--border-color)' }}>
                      <div style={{ fontSize: '1.2rem', fontWeight: 'bold' }}>{stadium.price} <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: 'normal' }}>{t('perHour')}</span></div>
                      <button className="btn-primary" style={{ padding: '0.5rem 1rem', fontSize: '0.9rem', borderRadius: '8px' }}>{t('viewDetails')}</button>
                    </div>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
