import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { authAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';

// OFPPT diamonds SVG
const OFPPTDiamonds = () => (
  <svg width="72" height="44" viewBox="0 0 80 52" fill="none" xmlns="http://www.w3.org/2000/svg">
    <g transform="translate(0,6)">
      <rect x="14" y="0" width="18" height="18" rx="2" transform="rotate(45 14 0)" fill="#2c8540" />
    </g>
    <g transform="translate(28,6)">
      <rect x="14" y="0" width="18" height="18" rx="2" transform="rotate(45 14 0)" fill="#8b8d8e" />
    </g>
    <g transform="translate(56,6)">
      <rect x="14" y="0" width="18" height="18" rx="2" transform="rotate(45 14 0)" fill="#1e4394" />
    </g>
  </svg>
);

export default function Login() {
  const { login }  = useAuth();
  const navigate   = useNavigate();
  const [form, setForm]       = useState({ email: '', password: '' });
  const [error, setError]     = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = e => setForm(f => ({ ...f, [e.target.name]: e.target.value }));

  const handleSubmit = async e => {
    e.preventDefault(); setError(''); setLoading(true);
    try {
      const res = await authAPI.login(form);
      login(res.data.user, res.data.token);
      navigate('/');
    } catch (err) {
      setError(err.response?.data?.message || 'Email ou mot de passe incorrect.');
    } finally { setLoading(false); }
  };

  return (
    <div className="login-page">
      <div className="login-box">
        {/* STRIPE */}
        <div className="ofppt-stripe" style={{ marginBottom: 28, borderRadius: 4 }} />

        {/* LOGO */}
        <div className="login-logo">
          <OFPPTDiamonds />
          <span className="brand">OFPPT</span>
          <div className="sub">Panneau d'Administration — Formation Pro</div>
        </div>

        {error && <div className="login-error">⚠️ {error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="form-group" style={{ marginBottom: 14 }}>
            <label>Adresse email</label>
            <input
              type="email" name="email" autoFocus required
              placeholder="admin@ofppt.ma"
              value={form.email} onChange={handleChange}
            />
          </div>
          <div className="form-group" style={{ marginBottom: 24 }}>
            <label>Mot de passe</label>
            <input
              type="password" name="password" required
              placeholder="••••••••"
              value={form.password} onChange={handleChange}
            />
          </div>
          <button type="submit" className="btn btn-primary login-btn" disabled={loading}>
            {loading ? '⏳ Connexion en cours…' : '🔐 Se connecter'}
          </button>
        </form>

        <div style={{ textAlign: 'center', marginTop: 24, fontSize: 11, color: 'var(--muted)' }}>
          OFPPT — Office de la Formation Professionnelle et de la Promotion du Travail
        </div>
      </div>
    </div>
  );
}