"use client";
import { use } from 'react';
import { MapPin, Maximize, Phone, Star, ShieldCheck, Zap, Droplets, Calendar, Clock, MessageSquare, CheckCircle, Heart } from 'lucide-react';
import { useState } from 'react';
import LoadingSpinner from '../../components/LoadingSpinner';
import { useGetStadiumByIdQuery, useCreateReviewMutation, useCreateBookingMutation, useGetMyFavoritesQuery, useToggleFavoriteMutation } from '@/lib/api';
import { useAppSelector } from '@/lib/hooks';
import { useTranslation } from 'react-i18next';

export default function StadiumDetail({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const [selectedSlots, setSelectedSlots] = useState<string[]>([]);
  const [selectedDate, setSelectedDate] = useState("");
  const [reviewText, setReviewText] = useState("");
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewError, setReviewError] = useState("");
  const [bookingMsg, setBookingMsg] = useState("");
  const [bookingError, setBookingError] = useState("");
  const [activePhoto, setActivePhoto] = useState(0);

  const { data, isLoading, refetch } = useGetStadiumByIdQuery(id);
  const [createReview, { isLoading: reviewLoading }] = useCreateReviewMutation();
  const [createBooking, { isLoading: bookingLoading }] = useCreateBookingMutation();
  const { data: favsData } = useGetMyFavoritesQuery();
  const [toggleFav] = useToggleFavoriteMutation();
  const { token } = useAppSelector((state) => state.auth);
  const { t } = useTranslation();

  const isFavorited = (favsData?.data || []).some((f: any) => f.stadiumId === id);

  const stadium = data?.data;
  const timeSlots = ["16:00 - 17:00", "17:00 - 18:00", "18:00 - 19:00", "19:00 - 20:00", "20:00 - 21:00", "21:00 - 22:00", "22:00 - 23:00"];

  const toggleSlot = (slot: string) => {
    setSelectedSlots(prev => 
      prev.includes(slot) ? prev.filter(s => s !== slot) : [...prev, slot]
    );
  };

  const submitReview = async () => {
    setReviewError("");
    if (!token) { setReviewError("Please sign in to leave a review"); return; }
    try {
      const result = await createReview({ stadiumId: id, body: { text: reviewText, rating: reviewRating } }).unwrap();
      if (result.success) { setReviewText(""); setReviewRating(5); refetch(); }
      else setReviewError(result.message);
    } catch (e: any) { setReviewError(e?.data?.message || "Error submitting review"); }
  };

  const handleBooking = async () => {
    setBookingError(""); setBookingMsg("");
    if (!token) { setBookingError("Please sign in to book a field"); return; }
    if (!selectedDate) { setBookingError("Please select a date"); return; }
    if (selectedSlots.length === 0) { setBookingError("Please select at least one time slot"); return; }
    try {
      const result = await createBooking({ stadiumId: id, date: selectedDate, timeSlots: selectedSlots }).unwrap();
      if (result.success) {
        const hours = selectedSlots.length;
        const total = stadium.price * hours;
        setBookingMsg(`Booked ${hours} hour${hours > 1 ? 's' : ''} for ${total} TJS!`);
        setSelectedSlots([]);
        setSelectedDate("");
        refetch();
      } else {
        setBookingError(result.message);
      }
    } catch (e: any) { setBookingError(e?.data?.message || "Booking failed"); }
  };

  if (isLoading) return <LoadingSpinner />;
  if (!stadium) return <div style={{padding:'100px', color:'white', textAlign:'center'}}>Stadium not found</div>;

  const photos = stadium.photos || [];
  const totalPrice = stadium.price * selectedSlots.length;

  return (
    <div className="stadium-detail-page animate-fade-in">
      {/* HERO */}
      <div className="detail-hero">
        <img src={photos[activePhoto] || "/bg.png"} alt="Stadium" />
        <div className="detail-hero-overlay">
          <h1 className="detail-hero-title">{stadium.name}</h1>
          <div className="detail-row" style={{ fontSize: '1.2rem' }}>
            <MapPin color="var(--primary)" />
            <span>{stadium.address}</span>
          </div>
          <div className="detail-row" style={{ marginTop: '0.5rem' }}>
            <Star color="#f5c518" fill="#f5c518" />
            <span style={{ fontSize: '1.2rem', fontWeight: 'bold' }}>{stadium.rating ? stadium.rating.toFixed(1) : 'New'}</span>
            <span style={{ opacity: 0.8 }}>({stadium.reviewCount || 0} {t('reviews')})</span>
          </div>
          {/* Favorite button */}
          {token && (
            <button
              onClick={() => toggleFav({ stadiumId: id })}
              title={isFavorited ? t('removeFromFav') : t('addToFav')}
              style={{
                position: 'absolute', top: '20px', right: '20px',
                background: isFavorited ? 'rgba(255,50,100,0.9)' : 'rgba(0,0,0,0.5)',
                border: 'none', borderRadius: '50%', width: '48px', height: '48px',
                cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center',
                backdropFilter: 'blur(10px)', transition: 'all 0.3s ease',
                boxShadow: isFavorited ? '0 4px 20px rgba(255,50,100,0.5)' : 'none'
              }}
            >
              <Heart size={22} color="white" fill={isFavorited ? 'white' : 'none'} />
            </button>
          )}
        </div>
      </div>

      {/* Photo thumbnails */}
      {photos.length > 1 && (
        <div style={{ display: 'flex', gap: '0.75rem', padding: '1rem 5%', background: 'rgba(15,23,42,0.9)' }}>
          {photos.map((photo: string, i: number) => (
            <div 
              key={i} onClick={() => setActivePhoto(i)} 
              style={{ 
                cursor: 'pointer', flex: 1, height: '80px', borderRadius: '12px', overflow: 'hidden',
                border: activePhoto === i ? '3px solid var(--primary)' : '3px solid transparent',
                opacity: activePhoto === i ? 1 : 0.5, transition: 'all 0.3s ease',
                boxShadow: activePhoto === i ? '0 0 15px rgba(0,255,136,0.4)' : 'none'
              }}
            >
              <img src={photo} alt={`Photo ${i+1}`} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
            </div>
          ))}
        </div>
      )}

      <div className="detail-content">
        <div className="detail-main delay-1 animate-fade-in">
          <div className="detail-section">
            <h2>{t('overview')}</h2>
            <p style={{ color: 'var(--text-muted)', lineHeight: '1.8' }}>
              Experience top-tier football at {stadium.name}. {stadium.is_indoor ? 'Indoor facility, perfect for any weather.' : 'Outdoor pitch with fantastic fresh air.'}
            </p>
          </div>

          <div className="detail-grid">
            <div className="detail-grid-item"><Maximize color="var(--primary)" /><div><strong>{t('dimensions')}</strong><p>{stadium.length}m x {stadium.width}m</p></div></div>
            <div className="detail-grid-item"><Phone color="var(--primary)" /><div><strong>{t('contact')}</strong><p>{stadium.phone}</p></div></div>
            <div className="detail-grid-item"><ShieldCheck color="var(--primary)" /><div><strong>{t('quality')}</strong><p>FIFA Pro Standard</p></div></div>
            <div className="detail-grid-item"><Zap color="var(--primary)" /><div><strong>{t('lighting')}</strong><p>500 Lux LED</p></div></div>
            <div className="detail-grid-item"><Droplets color="var(--primary)" /><div><strong>{t('facilities')}</strong><p>Showers & Lockers</p></div></div>
          </div>

          {/* REVIEWS */}
          <div className="detail-section" style={{ marginTop: '3rem' }}>
            <h2><MessageSquare size={24} style={{display:'inline', verticalAlign:'middle', marginRight:'10px'}}/> {t('reviews')}</h2>
            <div style={{ background: 'var(--bg-card)', padding: '1.5rem', borderRadius: '12px', border: '1px solid var(--border-color)', marginBottom: '2rem' }}>
              <h3 style={{ marginBottom: '1rem' }}>{t('leaveReview')}</h3>
              {reviewError && <p style={{color:'#ff3264', marginBottom:'1rem'}}>{reviewError}</p>}
              <div style={{ display: 'flex', gap: '1rem', marginBottom: '1rem', alignItems: 'center' }}>
                <span>Rating:</span>
                <select value={reviewRating} onChange={e=>setReviewRating(parseInt(e.target.value))} className="form-input" style={{ width: '100px' }}>
                  {[5,4,3,2,1].map(n => <option key={n} value={n}>{n} ★</option>)}
                </select>
              </div>
              <textarea value={reviewText} onChange={e=>setReviewText(e.target.value)} className="form-input" placeholder="Share your experience..." style={{ height: '100px', resize: 'vertical' }} />
              <button onClick={submitReview} disabled={reviewLoading} className="btn-primary" style={{ marginTop: '1rem' }}>
                {reviewLoading ? '...' : t('submitReview')}
              </button>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {stadium.reviews?.length > 0 ? stadium.reviews.map((rev: any) => (
                <div key={rev.id} style={{ background: 'rgba(255,255,255,0.02)', padding: '1.5rem', borderRadius: '12px', border: '1px solid var(--border-color)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                    <strong>{rev.author?.username || 'Player'}</strong>
                    <span style={{ color: '#f5c518', fontWeight: 'bold' }}>★ {rev.rating}</span>
                  </div>
                  <p style={{ color: 'var(--text-muted)' }}>{rev.text}</p>
                </div>
              )) : <p style={{ color: 'var(--text-muted)', fontStyle: 'italic' }}>{t('noReviews')}</p>}
            </div>
          </div>
        </div>

        {/* BOOKING SIDEBAR */}
        <aside className="booking-card delay-2 animate-fade-in">
          <div className="booking-price">
            {stadium.price} <span>TJS / hour</span>
          </div>
          
          <div className="form-group">
            <label className="form-label"><Calendar size={16} style={{display:'inline', marginRight:'5px'}}/> {t('selectDate')}</label>
            <input type="date" className="form-input" value={selectedDate} onChange={e => setSelectedDate(e.target.value)} min={new Date().toISOString().split('T')[0]} />
          </div>

          <div className="form-group">
            <label className="form-label"><Clock size={16} style={{display:'inline', marginRight:'5px'}}/> {t('selectTimeSlots')} <span style={{color:'var(--primary)', fontSize:'0.8rem'}}>({t('pickMultiple')})</span></label>
            <div className="time-slots">
              {timeSlots.map(slot => {
                const isBooked = stadium.booked_hours?.includes(slot);
                const isSelected = selectedSlots.includes(slot);
                return (
                  <button 
                    key={slot} 
                    disabled={isBooked}
                    className={`time-slot-btn ${isSelected ? 'active' : ''}`}
                    onClick={() => !isBooked && toggleSlot(slot)}
                    style={isBooked ? { opacity: 0.3, cursor: 'not-allowed', textDecoration: 'line-through' } : {}}
                  >
                    {slot}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Price summary */}
          {selectedSlots.length > 0 && (
            <div style={{ background: 'rgba(0,255,136,0.05)', border: '1px solid var(--border-color)', borderRadius: '12px', padding: '1rem', marginBottom: '1rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem', color: 'var(--text-muted)' }}>
                <span>{stadium.price} TJS × {selectedSlots.length} hour{selectedSlots.length > 1 ? 's' : ''}</span>
                <span style={{ fontWeight: 'bold', color: 'var(--text-main)' }}>{totalPrice} TJS</span>
              </div>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                {selectedSlots.join(' • ')}
              </div>
            </div>
          )}

          {bookingError && <p style={{color:'#ff3264', marginBottom:'1rem', fontSize:'0.9rem'}}>{bookingError}</p>}
          {bookingMsg && (
            <div style={{ background: 'rgba(0,255,136,0.1)', border: '1px solid var(--primary)', borderRadius: '12px', padding: '1rem', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--primary)' }}>
              <CheckCircle size={20} /> {bookingMsg}
            </div>
          )}

          <button onClick={handleBooking} disabled={bookingLoading || selectedSlots.length === 0} className="btn-primary" style={{ width: '100%', padding: '1rem', fontSize: '1.1rem', opacity: selectedSlots.length === 0 ? 0.5 : 1 }}>
            {bookingLoading ? '...' : selectedSlots.length > 0 ? `${t('bookHours', { count: selectedSlots.length })} — ${totalPrice} TJS` : t('selectSlots')}
          </button>
          
          <p style={{ textAlign: 'center', marginTop: '1rem', color: 'var(--text-muted)', fontSize: '0.9rem' }}>
            {t('instantConfirm')}
          </p>
        </aside>
      </div>
    </div>
  );
}
