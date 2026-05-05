"use client";
import { MapPin, Maximize, SlidersHorizontal, Clock, Wallet, Star } from 'lucide-react';
import Link from 'next/link';
import LoadingSpinner from '../components/LoadingSpinner';
import { useGetStadiumsQuery } from '@/lib/api';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

export default function Stadiums() {
  const [priceLimit, setPriceLimit] = useState(500);
  const [activeSlot, setActiveSlot] = useState("All");
  const { data, isLoading } = useGetStadiumsQuery();
  const { t } = useTranslation();

  const timeSlots = ["All", "16:00 - 17:00", "17:00 - 18:00", "18:00 - 19:00", "19:00 - 20:00", "20:00 - 21:00", "21:00 - 22:00", "22:00 - 23:00"];

  const stadiums = data?.data || [];

  const filteredStadiums = stadiums.filter((s: any) => {
    if (s.price > priceLimit) return false;
    if (activeSlot !== "All" && s.booked_hours?.includes(activeSlot)) return false;
    return true;
  });

  return (
    <div className="stadiums-page animate-fade-in">
      
      <aside className="filters-sidebar delay-1 animate-fade-in">
        <div className="filter-group">
          <h3 className="filter-title"><SlidersHorizontal size={20} /> {t('filters')}</h3>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: '1rem' }}>
            {t('findPerfect')}
          </p>
        </div>

        <div className="filter-group">
          <label className="filter-label"><Wallet size={16} /> {t('maxPrice')}: {priceLimit} TJS</label>
          <input 
            type="range" 
            min="100" 
            max="500" 
            step="50"
            value={priceLimit} 
            onChange={(e) => setPriceLimit(Number(e.target.value))}
            className="slider" 
          />
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '0.5rem' }}>
            <span>100 TJS</span>
            <span>500 TJS</span>
          </div>
        </div>

        <div className="filter-group">
          <label className="filter-label"><Clock size={16} /> {t('availableHours')}</label>
          <div className="time-slots">
            {timeSlots.map(slot => (
              <button 
                key={slot} 
                className={`time-slot-btn ${activeSlot === slot ? 'active' : ''}`}
                onClick={() => setActiveSlot(slot)}
              >
                {slot === "All" ? t('all') : slot}
              </button>
            ))}
          </div>
        </div>
      </aside>

      <main className="stadiums-main delay-2 animate-fade-in">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
          <h2>{t('stadiums')} ({filteredStadiums.length})</h2>
        </div>

        {isLoading ? (
          <LoadingSpinner />
        ) : (
          <div className="grid">
            {filteredStadiums.map((stadium: any) => (
              <Link href={`/stadiums/${stadium.id}`} key={stadium.id} style={{ textDecoration: 'none', color: 'inherit' }}>
                <div className="card stadium-card">
                  <div className="stadium-image-wrapper">
                    <img src={stadium.photos?.[0] || "/bg.png"} alt="Stadium" className="stadium-image" />
                    <div className="stadium-status free">
                      {stadium.is_indoor ? t('indoor') : t('outdoor')}
                    </div>
                  </div>
                  
                  <div className="stadium-info">
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                      <h3 className="stadium-name">{stadium.name}</h3>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.2rem', color: '#f5c518', fontWeight: 'bold' }}>
                        <Star size={16} fill="#f5c518" />
                        {stadium.rating ? stadium.rating.toFixed(1) : 'New'}
                      </div>
                    </div>
                    
                    <div className="stadium-details-row">
                      <span><MapPin size={16} /> {stadium.address || 'Dushanbe'}</span>
                      <span><Maximize size={16} /> {stadium.length}x{stadium.width}m</span>
                    </div>

                    <div className="stadium-footer">
                      <div className="stadium-price">
                        {stadium.price} <span>{t('perHour')}</span>
                      </div>
                      <button className="btn-primary" style={{ padding: '0.5rem 1rem', fontSize: '0.9rem' }}>
                        {t('viewDetails')}
                      </button>
                    </div>
                  </div>
                </div>
              </Link>
            ))}
            {filteredStadiums.length === 0 && (
              <p style={{ color: 'var(--text-muted)' }}>No stadiums match your filters.</p>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
