"use client";
import { LogIn } from "lucide-react";
import Link from "next/link";
import { useState } from 'react';
import { useLoginMutation } from '@/lib/api';
import { useAppDispatch } from '@/lib/hooks';
import { setCredentials } from '@/lib/authSlice';
import { useTranslation } from 'react-i18next';

export default function Login() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [login, { isLoading }] = useLoginMutation();
  const dispatch = useAppDispatch();
  const { t } = useTranslation();

  const handleLogin = async () => {
    try {
      const data = await login({ username, password }).unwrap();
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
      setError(e?.data?.message || "Login failed");
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-bg">
        <img src="/bg.png" alt="Stadium background" />
      </div>
      
      <div className="auth-container animate-fade-in">
        <div className="auth-header">
          <h2>{t('welcomeBack')}</h2>
          <p>{t('loginToAccount')}</p>
        </div>

        <form onSubmit={(e) => { e.preventDefault(); handleLogin(); }}>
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
            <LogIn size={20} />
            {isLoading ? '...' : t('signIn')}
          </button>
        </form>

        <div className="auth-footer">
          <Link href="/register" className="auth-link">{t('register')}</Link>
        </div>
      </div>
    </div>
  );
}
