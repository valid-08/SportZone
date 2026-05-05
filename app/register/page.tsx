"use client";
import Link from "next/link";
import { UserPlus } from "lucide-react";
import { useState } from "react";
import { useRegisterMutation } from '@/lib/api';
import { useAppDispatch } from '@/lib/hooks';
import { setCredentials } from '@/lib/authSlice';
import { useTranslation } from 'react-i18next';

export default function Register() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("USER");
  const [error, setError] = useState("");
  const [register, { isLoading }] = useRegisterMutation();
  const dispatch = useAppDispatch();
  const { t } = useTranslation();

  const handleRegister = async () => {
    try {
      const data = await register({ username, password, role }).unwrap();
      if (data.success) {
        dispatch(setCredentials({ token: data.token, role: data.role }));
        if (data.role === 'OWNER') {
          window.location.href = "/admin";
        } else {
          window.location.href = "/";
        }
      } else {
        setError(data.message);
      }
    } catch (e: any) {
      setError(e?.data?.message || "Registration failed");
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-bg">
        <img src="/bg.png" alt="Stadium background" />
      </div>
      
      <div className="auth-container animate-fade-in">
        <div className="auth-header">
          <h2>{t('createAccount')}</h2>
          <p>{t('joinUs')}</p>
        </div>

        <form onSubmit={(e) => { e.preventDefault(); handleRegister(); }}>
          
          <div className="form-group" style={{ marginBottom: '1.5rem' }}>
            <label className="form-label">{t('role')}</label>
            <div style={{ display: 'flex', gap: '1rem' }}>
              <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer' }}>
                <input type="radio" name="role" value="USER" checked={role === 'USER'} onChange={() => setRole('USER')} />
                {t('user')}
              </label>
              <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer' }}>
                <input type="radio" name="role" value="OWNER" checked={role === 'OWNER'} onChange={() => setRole('OWNER')} />
                {t('owner')}
              </label>
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">{t('username')}</label>
            <input type="text" value={username} onChange={e=>setUsername(e.target.value)} className="form-input" placeholder={t('username')} required />
          </div>
          
          <div className="form-group">
            <label className="form-label">{t('password')}</label>
            <input type="password" value={password} onChange={e=>setPassword(e.target.value)} className="form-input" placeholder={t('password')} required />
          </div>

          {error && <p style={{color:'#ff3264', marginBottom:'1rem'}}>{error}</p>}

          <button type="submit" disabled={isLoading} className="btn-primary auth-btn" style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '0.5rem' }}>
            <UserPlus size={20} />
            {isLoading ? '...' : t('register')}
          </button>
        </form>

        <div className="auth-footer">
          <Link href="/login" className="auth-link">{t('signIn')}</Link>
        </div>
      </div>
    </div>
  );
}
