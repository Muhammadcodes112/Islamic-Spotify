import React, { useContext, useState } from 'react';
import { X } from 'lucide-react';
import { AuthContext } from '../context/AuthContext';

const overlay = {
  position: 'fixed',
  inset: 0,
  background: 'rgba(0,0,0,0.75)',
  zIndex: 2000,
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  padding: 24,
};

const modal = {
  width: '100%',
  maxWidth: 420,
  background: 'linear-gradient(180deg, #1a1a1a 0%, #121212 100%)',
  borderRadius: 8,
  padding: 32,
  boxShadow: '0 24px 64px rgba(0,0,0,0.6)',
  position: 'relative',
};

const inputStyle = {
  width: '100%',
  padding: '14px 16px',
  borderRadius: 4,
  border: '1px solid #727272',
  background: '#121212',
  color: '#fff',
  fontSize: 14,
  marginBottom: 16,
  outline: 'none',
};

const labelStyle = { display: 'block', fontSize: 12, fontWeight: 700, marginBottom: 8, color: '#fff' };

const primaryBtn = {
  width: '100%',
  padding: 14,
  borderRadius: 500,
  background: '#1db954',
  color: '#000',
  fontWeight: 700,
  fontSize: 16,
  border: 'none',
  cursor: 'pointer',
  marginTop: 8,
};

export function AuthModals({ mode, onClose, onSwitch }) {
  const { login, signup } = useContext(AuthContext);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  if (!mode) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');
    if (!email.trim() || !password.trim()) {
      setError('Please enter email and password.');
      return;
    }
    if (mode === 'signup' && !name.trim()) {
      setError('Please enter your name.');
      return;
    }
    if (password.length < 4) {
      setError('Password must be at least 4 characters.');
      return;
    }
    if (mode === 'login') login(email.trim(), password);
    else signup(name.trim(), email.trim(), password);
    onClose();
  };

  return (
    <div style={overlay} role="presentation" onClick={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        style={modal}
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          style={{ position: 'absolute', top: 16, right: 16, color: '#b3b3b3', padding: 8 }}
          aria-label="Close"
        >
          <X size={24} />
        </button>
        <h2 style={{ fontSize: 28, fontWeight: 700, marginBottom: 8, letterSpacing: -0.5 }}>
          {mode === 'login' ? 'Log in' : 'Sign up free'}
        </h2>
        <p style={{ color: '#b3b3b3', fontSize: 14, marginBottom: 24 }}>
          {mode === 'login'
            ? 'Welcome back to Quran — your listening stays on this device.'
            : 'Create an account to save likes and playlists on this device.'}
        </p>
        <form onSubmit={handleSubmit}>
          {mode === 'signup' && (
            <label style={labelStyle}>
              Name
              <input
                style={inputStyle}
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your name"
                autoComplete="name"
              />
            </label>
          )}
          <label style={labelStyle}>
            Email
            <input
              style={inputStyle}
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@domain.com"
              autoComplete="email"
            />
          </label>
          <label style={labelStyle}>
            Password
            <input
              style={inputStyle}
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
            />
          </label>
          {error && <p style={{ color: '#f3727f', fontSize: 13, marginBottom: 8 }}>{error}</p>}
          <button type="submit" style={primaryBtn}>
            {mode === 'login' ? 'Log in' : 'Sign up'}
          </button>
        </form>
        <p style={{ textAlign: 'center', marginTop: 24, color: '#b3b3b3', fontSize: 14 }}>
          {mode === 'login' ? (
            <>
              No account?{' '}
              <button type="button" onClick={() => onSwitch('signup')} style={{ color: '#fff', fontWeight: 700, textDecoration: 'underline', background: 'none', border: 'none', cursor: 'pointer' }}>
                Sign up
              </button>
            </>
          ) : (
            <>
              Have an account?{' '}
              <button type="button" onClick={() => onSwitch('login')} style={{ color: '#fff', fontWeight: 700, textDecoration: 'underline', background: 'none', border: 'none', cursor: 'pointer' }}>
                Log in
              </button>
            </>
          )}
        </p>
      </div>
    </div>
  );
}
