"use client";
import { useEffect, useState, useRef } from 'react';
import { Settings, Plus, MapPin, Clock, Edit, Users, Trash2, X } from 'lucide-react';
import { useGetMyStadiumsQuery, useUpdateStadiumMutation, useDeleteStadiumMutation, useCreateStadiumMutation, useGetUsersQuery, useDeleteUserMutation } from '@/lib/api';
import { useAppDispatch } from '@/lib/hooks';
import { logout } from '@/lib/authSlice';
import LoadingSpinner from '../components/LoadingSpinner';
import ConfirmModal from '../components/ConfirmModal';

export default function AdminDashboard() {
  const [activeTab, setActiveTab] = useState('stadiums');
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<{ type: string; id: string; name: string } | null>(null);
  const formRef = useRef<HTMLDivElement>(null);
  const dispatch = useAppDispatch();
  
  const { data: stadiumsData, isLoading: stadiumsLoading } = useGetMyStadiumsQuery();
  const { data: usersData, isLoading: usersLoading } = useGetUsersQuery();
  const [updateStadium] = useUpdateStadiumMutation();
  const [deleteStadium] = useDeleteStadiumMutation();
  const [createStadium, { isLoading: creating }] = useCreateStadiumMutation();
  const [deleteUser] = useDeleteUserMutation();

  const stadiums = stadiumsData?.data || [];
  const users = usersData?.data || [];

  // Form state
  const [form, setForm] = useState({
    name: '', address: '', phone: '', whatsapp: '', landmark: '',
    length: '', width: '', price: '', is_indoor: false, photos: ''
  });

  const resetForm = () => {
    setForm({ name: '', address: '', phone: '', whatsapp: '', landmark: '', length: '', width: '', price: '', is_indoor: false, photos: '' });
    setShowAddForm(false);
    setEditingId(null);
  };

  const openEdit = (stadium: any) => {
    setForm({
      name: stadium.name, address: stadium.address, phone: stadium.phone,
      whatsapp: stadium.whatsapp, landmark: stadium.landmark,
      length: String(stadium.length), width: String(stadium.width),
      price: String(stadium.price), is_indoor: stadium.is_indoor,
      photos: (stadium.photos || []).join('\n')
    });
    setEditingId(stadium.id);
    setShowAddForm(true);
    // Scroll to form after state update
    setTimeout(() => {
      formRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 100);
  };

  const handleSubmit = async () => {
    const body = {
      name: form.name, address: form.address, phone: form.phone,
      whatsapp: form.whatsapp, landmark: form.landmark,
      length: parseFloat(form.length), width: parseFloat(form.width),
      price: parseFloat(form.price), is_indoor: form.is_indoor,
      photos: form.photos.split('\n').map(s => s.trim()).filter(Boolean)
    };
    try {
      if (editingId) {
        await updateStadium({ id: editingId, body }).unwrap();
      } else {
        await createStadium(body).unwrap();
      }
      resetForm();
    } catch (e: any) {
      alert(e?.data?.message || 'Error saving stadium');
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      if (deleteTarget.type === 'stadium') {
        await deleteStadium(deleteTarget.id).unwrap();
      } else {
        await deleteUser(deleteTarget.id).unwrap();
      }
    } catch (e: any) {
      console.error(e);
    }
    setDeleteTarget(null);
  };

  const timeSlots = ["16:00 - 17:00", "17:00 - 18:00", "18:00 - 19:00", "19:00 - 20:00", "20:00 - 21:00", "21:00 - 22:00", "22:00 - 23:00"];

  // Use local state for optimistic slot toggling — initialize only once
  const [localStadiums, setLocalStadiums] = useState<any[]>([]);
  const initializedRef = useRef(false);
  
  useEffect(() => {
    if (stadiums.length > 0 && !initializedRef.current) {
      setLocalStadiums(stadiums);
      initializedRef.current = true;
    }
  }, [stadiums]);
  
  // Also sync when stadiums are added/deleted (length changes)
  useEffect(() => {
    if (stadiums.length !== localStadiums.length && initializedRef.current) {
      setLocalStadiums(stadiums);
    }
  }, [stadiums.length]);

  const toggleHour = async (stadiumId: string, slot: string) => {
    let newBookedHours: string[] = [];
    setLocalStadiums(prev => prev.map(s => {
      if (s.id === stadiumId) {
        const isBooked = s.booked_hours?.includes(slot);
        newBookedHours = isBooked ? s.booked_hours.filter((h: string) => h !== slot) : [...(s.booked_hours || []), slot];
        return { ...s, booked_hours: newBookedHours };
      }
      return s;
    }));
    await updateStadium({ id: stadiumId, body: { booked_hours: newBookedHours } });
  };

  return (
    <div className="admin-page animate-fade-in">
      {/* DELETE CONFIRMATION MODAL */}
      <ConfirmModal
        isOpen={!!deleteTarget}
        title={deleteTarget?.type === 'stadium' ? 'Delete Stadium' : 'Delete User'}
        message={deleteTarget?.type === 'stadium' 
          ? `Are you sure you want to delete "${deleteTarget?.name}"? All bookings and reviews for this stadium will be permanently removed.`
          : `Are you sure you want to delete user "${deleteTarget?.name}"? This action cannot be undone.`}
        confirmText="Yes, Delete"
        cancelText="Keep It"
        onConfirm={confirmDelete}
        onCancel={() => setDeleteTarget(null)}
        danger={true}
      />

      <div className="admin-sidebar">
        <h2><Settings size={24} /> Admin Panel</h2>
        <nav className="admin-nav">
          <a href="#" className={activeTab === 'stadiums' ? 'active' : ''} onClick={(e) => { e.preventDefault(); setActiveTab('stadiums'); }}>
            <MapPin size={16} /> My Stadiums
          </a>
          <a href="#" className={activeTab === 'users' ? 'active' : ''} onClick={(e) => { e.preventDefault(); setActiveTab('users'); }}>
            <Users size={16} /> Users
          </a>
          <button onClick={() => { dispatch(logout()); window.location.href = '/'; }} 
            style={{ marginTop: 'auto', color: '#ff3366', textAlign: 'left', background: 'transparent', border: 'none', cursor: 'pointer', fontSize: '1rem', padding: '0.8rem 1rem' }}>
            Logout
          </button>
        </nav>
      </div>

      <main className="admin-content">
        {/* ========== STADIUMS TAB ========== */}
        {activeTab === 'stadiums' && (
          <>
            <div className="admin-header">
              <h1>My Stadiums</h1>
              <button className="btn-primary" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }} onClick={() => { resetForm(); setShowAddForm(true); setTimeout(() => formRef.current?.scrollIntoView({ behavior: 'smooth' }), 100); }}>
                <Plus size={18} /> Add Stadium
              </button>
            </div>

            {/* ADD / EDIT FORM */}
            {showAddForm && (
              <div ref={formRef} className="admin-stadium-card" style={{ marginBottom: '2rem', border: '1px solid var(--primary)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                  <h3 style={{ color: 'var(--primary)' }}>{editingId ? '✏️ Edit Stadium' : '➕ Add New Stadium'}</h3>
                  <button onClick={resetForm} style={{ background: 'transparent', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}><X size={20} /></button>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                  <div className="form-group">
                    <label className="form-label">Stadium Name *</label>
                    <input className="form-input" value={form.name} onChange={e => setForm({...form, name: e.target.value})} placeholder="e.g. Arena Dushanbe" />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Address *</label>
                    <input className="form-input" value={form.address} onChange={e => setForm({...form, address: e.target.value})} placeholder="Somoni Ave 14" />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Phone</label>
                    <input className="form-input" value={form.phone} onChange={e => setForm({...form, phone: e.target.value})} placeholder="+992 90 000 0000" />
                  </div>
                  <div className="form-group">
                    <label className="form-label">WhatsApp</label>
                    <input className="form-input" value={form.whatsapp} onChange={e => setForm({...form, whatsapp: e.target.value})} placeholder="+992 90 000 0000" />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Length (m)</label>
                    <input className="form-input" type="number" value={form.length} onChange={e => setForm({...form, length: e.target.value})} placeholder="105" />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Width (m)</label>
                    <input className="form-input" type="number" value={form.width} onChange={e => setForm({...form, width: e.target.value})} placeholder="68" />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Price (TJS/hour) *</label>
                    <input className="form-input" type="number" value={form.price} onChange={e => setForm({...form, price: e.target.value})} placeholder="250" />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Landmark</label>
                    <input className="form-input" value={form.landmark} onChange={e => setForm({...form, landmark: e.target.value})} placeholder="Near the park" />
                  </div>
                  <div className="form-group" style={{ gridColumn: '1 / -1' }}>
                    <label className="form-label">Photo URLs (one per line)</label>
                    <textarea className="form-input" value={form.photos} onChange={e => setForm({...form, photos: e.target.value})} placeholder="https://images.unsplash.com/..." style={{ height: '80px', resize: 'vertical' }} />
                  </div>
                  <div className="form-group" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <input type="checkbox" id="is_indoor" checked={form.is_indoor} onChange={e => setForm({...form, is_indoor: e.target.checked})} />
                    <label htmlFor="is_indoor">Indoor Stadium</label>
                  </div>
                </div>
                <button onClick={handleSubmit} disabled={creating} className="btn-primary" style={{ marginTop: '1rem' }}>
                  {creating ? 'Saving...' : editingId ? 'Save Changes' : 'Create Stadium'}
                </button>
              </div>
            )}

            {stadiumsLoading ? <LoadingSpinner /> : (
              <div className="admin-stadiums">
                {localStadiums.length === 0 && !showAddForm && <p style={{color:'var(--text-muted)'}}>No stadiums yet. Click "Add Stadium" to create one.</p>}
                {localStadiums.map(stadium => (
                  <div key={stadium.id} className="admin-stadium-card">
                    <div className="admin-stadium-header">
                      <div>
                        <h3 style={{ fontSize: '1.4rem', marginBottom: '0.5rem' }}>{stadium.name}</h3>
                        <p style={{ color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '0.4rem', flexWrap: 'wrap' }}>
                          <MapPin size={16} /> {stadium.address}
                          <span style={{ marginLeft: '0.5rem', padding: '0.2rem 0.6rem', background: 'rgba(255,255,255,0.1)', borderRadius: '12px', fontSize: '0.8rem' }}>
                            {stadium.is_indoor ? 'Indoor' : 'Outdoor'}
                          </span>
                          <span style={{ marginLeft: '0.5rem', color: 'var(--primary)', fontWeight: 'bold' }}>{stadium.price} TJS/hr</span>
                          {stadium.rating > 0 && <span style={{ marginLeft: '0.5rem', color: '#f5c518' }}>★ {stadium.rating.toFixed(1)}</span>}
                        </p>
                      </div>
                      <div style={{ display: 'flex', gap: '0.5rem' }}>
                        <button className="btn-outline" style={{ padding: '0.5rem' }} onClick={() => openEdit(stadium)}><Edit size={18} /></button>
                        <button className="btn-outline" style={{ padding: '0.5rem', color: '#ff3264', borderColor: 'rgba(255,50,100,0.3)' }} onClick={() => setDeleteTarget({ type: 'stadium', id: stadium.id, name: stadium.name })}><Trash2 size={18} /></button>
                      </div>
                    </div>
                    <div className="admin-stadium-body">
                      <h4 style={{ marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}><Clock size={18} /> Manage Availability</h4>
                      <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '1rem' }}>Click to toggle <span style={{color:'var(--primary)'}}>Free</span> / <span style={{color:'#ff3264'}}>Occupied</span></p>
                      <div className="admin-slots-grid">
                        {timeSlots.map(slot => (
                          <button key={slot} onClick={() => toggleHour(stadium.id, slot)} className={`admin-slot-btn ${stadium.booked_hours?.includes(slot) ? 'booked' : 'free'}`}>
                            {slot}<br/><span style={{ fontSize: '0.7rem', opacity: 0.7 }}>{stadium.booked_hours?.includes(slot) ? 'Occupied' : 'Free'}</span>
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </>
        )}

        {/* ========== USERS TAB ========== */}
        {activeTab === 'users' && (
          <>
            <div className="admin-header">
              <h1>User Management</h1>
              <p style={{ color: 'var(--text-muted)' }}>{users.length} total users</p>
            </div>
            {usersLoading ? <LoadingSpinner /> : (
              <div style={{ background: 'var(--bg-card)', borderRadius: '16px', border: '1px solid var(--border-color)', overflow: 'hidden' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                  <thead>
                    <tr style={{ background: 'rgba(255,255,255,0.05)', color: 'var(--text-muted)' }}>
                      <th style={{ padding: '1rem' }}>Username</th>
                      <th style={{ padding: '1rem' }}>Role</th>
                      <th style={{ padding: '1rem' }}>Created</th>
                      <th style={{ padding: '1rem', textAlign: 'right' }}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {users.map((user: any) => (
                      <tr key={user.id} style={{ borderBottom: '1px solid var(--border-color)' }}>
                        <td style={{ padding: '1rem', fontWeight: 'bold' }}>{user.username}</td>
                        <td style={{ padding: '1rem' }}>
                          <span style={{ padding: '0.25rem 0.75rem', borderRadius: '50px', fontSize: '0.8rem', fontWeight: 'bold', background: user.role === 'OWNER' ? 'rgba(0,255,136,0.1)' : 'rgba(255,255,255,0.05)', color: user.role === 'OWNER' ? 'var(--primary)' : 'var(--text-muted)', border: `1px solid ${user.role === 'OWNER' ? 'var(--primary)' : 'var(--border-color)'}` }}>
                            {user.role}
                          </span>
                        </td>
                        <td style={{ padding: '1rem', color: 'var(--text-muted)' }}>{new Date(user.createdAt).toLocaleDateString()}</td>
                        <td style={{ padding: '1rem', textAlign: 'right' }}>
                          <button className="btn-outline" style={{ padding: '0.4rem', borderRadius: '8px', color: '#ff3264', borderColor: 'rgba(255,50,100,0.2)' }} onClick={() => setDeleteTarget({ type: 'user', id: user.id, name: user.username })}>
                            <Trash2 size={16} />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </>
        )}
      </main>
    </div>
  );
}
