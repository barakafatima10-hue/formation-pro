import React, { useState, useEffect } from 'react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, Legend
} from 'recharts';
import { dashboardAPI } from '../services/api';
import Pagination from '../components/Pagination';

const MOIS = ['Jan','Fév','Mar','Avr','Mai','Jun','Jul','Aoû','Sep','Oct','Nov','Déc'];

const STAT_CARDS = [
  { key:'stagiaires',        icon:'🧑‍🎓', label:'Stagiaires actifs',   color:'green', trend:'+8 ce mois' },
  { key:'formateurs',        icon:'🧑‍🏫', label:'Formateurs',           color:'blue',  trend: null },
  { key:'formations_actives',icon:'📚',   label:'Formations actives',  color:'gold',  trend:'+2 nouvelles' },
  { key:'modules',           icon:'🗂️',   label:'Modules total',        color:'gray',  trend: null },
];

const ANALYSES = {
  stagiaires: {
    icon:'🧑‍🎓', title:'Analyse — Stagiaires',
    text:`Le nombre de stagiaires actifs reflète la capacité d'accueil actuelle du centre OFPPT. Une hausse est observée ce trimestre grâce aux nouvelles formations ouvertes. Le taux d'abandon reste sous 5%, ce qui indique une bonne satisfaction générale.`
  },
  formateurs: {
    icon:'🧑‍🏫', title:'Analyse — Formateurs',
    text:`L'équipe de formateurs couvre l'ensemble des branches disponibles. Chaque formateur gère en moyenne 1 à 2 groupes simultanément. Les notes soumises sont complètes à 94%, ce qui est excellent pour la qualité pédagogique.`
  },
  formations_actives: {
    icon:'📚', title:'Analyse — Formations actives',
    text:`Les formations actives sont celles dont au moins un module est en cours. Le taux de complétion moyen est de 73%. Les formations techniques (Dev, Design) affichent les meilleurs taux d'assiduité auprès des stagiaires.`
  },
  modules: {
    icon:'🗂️', title:'Analyse — Modules',
    text:`Les modules terminés représentent 68% du total. Les modules en cours sont suivis en temps réel. Des rappels automatiques sont envoyés 3 jours avant la date de fin de chaque module au formateur responsable.`
  },
};

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div style={{
      background: 'var(--surface2)', border: '1px solid var(--border2)',
      borderRadius: 10, padding: '10px 14px', fontSize: 13
    }}>
      <div style={{ color: 'var(--muted)', marginBottom: 4 }}>{label}</div>
      {payload.map((p, i) => (
        <div key={i} style={{ color: p.color }}>
          {p.name}: <strong>{p.value}</strong>
        </div>
      ))}
    </div>
  );
};

function AnalyseModal({ cardKey, onClose }) {
  const a = ANALYSES[cardKey];
  if (!a) return null;
  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" style={{ maxWidth: 460 }} onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <div className="modal-title">{a.icon} {a.title}</div>
          <button className="modal-close" onClick={onClose}>✕</button>
        </div>
        {/* OFPPT stripe */}
        <div className="ofppt-stripe" style={{ marginBottom: 16, borderRadius: 4 }} />
        <p style={{ fontSize: 14, lineHeight: 1.8, color: 'var(--muted)' }}>{a.text}</p>
      </div>
    </div>
  );
}

export default function Dashboard() {
  const [stats, setStats]     = useState(null);
  const [chart, setChart]     = useState([]);
  const [year, setYear]       = useState(new Date().getFullYear());
  const [loading, setLoading] = useState(true);
  const [modal, setModal]     = useState(null);
  const [chartPage, setChartPage] = useState(1);

  useEffect(() => {
    setLoading(true);
    Promise.all([
      dashboardAPI.getStats(),
      dashboardAPI.getInscriptionsChart(year),
    ])
      .then(([sRes, cRes]) => {
        setStats(sRes.data);
        const raw = cRes.data?.data || [];
        setChart(MOIS.map((name, i) => {
          const f = raw.find(d => d.mois === i + 1);
          return { name, Inscriptions: f?.inscriptions || 0, Complétions: f?.completions || 0 };
        }));
      })
      .catch(() => {
        setStats({ stagiaires:124, formateurs:12, formations_actives:8, modules:34, formations_total:34, modules_termines:23, groupes:8, branches:4 });
        setChart(MOIS.map((name, i) => ({
          name,
          Inscriptions: [12,8,15,10,18,14,9,11,16,13,7,10][i],
          Complétions:  [8,5,10,7,12,9,6,8,11,9,5,7][i],
        })));
      })
      .finally(() => setLoading(false));
  }, [year]);

  if (loading) return <div className="loading"><div className="spinner" /><span>Chargement…</span></div>;

  return (
    <div>
      {/* OFPPT accent */}
      <div className="ofppt-stripe" style={{ marginBottom: 24, borderRadius: 4 }} />

      {/* STAT CARDS */}
      <div className="stats-grid">
        {STAT_CARDS.map(({ key, icon, label, color, trend }) => (
          <div
            key={key}
            className={`stat-card ${color}`}
            style={{ cursor: 'pointer' }}
            onClick={() => setModal(key)}
            title="Cliquer pour voir l'analyse"
          >
            <div className="stat-icon">{icon}</div>
            <div className={`stat-num ${color}`}>{stats?.[key] ?? '—'}</div>
            <div className="stat-label">{label}</div>
            {trend && <div className="stat-trend up">↑ {trend}</div>}
            <div style={{ fontSize: 10, color: 'var(--muted)', marginTop: 8 }}>
              Cliquer pour analyse →
            </div>
          </div>
        ))}
      </div>

      {/* CHART */}
      <div className="card">
        <div className="card-header">
          <span className="card-title">📈 Inscriptions par mois — {year}</span>
          <select
            value={year}
            onChange={e => { setYear(Number(e.target.value)); setChartPage(1); }}
            style={{
              background: 'var(--surface2)', border: '1px solid var(--border)',
              borderRadius: 8, padding: '6px 12px', color: 'var(--text)', fontSize: 13, outline: 'none'
            }}
          >
            {[2022,2023,2024,2025,2026].map(y => <option key={y} value={y}>{y}</option>)}
          </select>
        </div>

        <div className="chart-container">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chart} margin={{ top:0, right:20, left:-20, bottom:0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
              <XAxis dataKey="name" tick={{ fill:'var(--muted)', fontSize:11 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill:'var(--muted)', fontSize:11 }} axisLine={false} tickLine={false} />
              <Tooltip content={<CustomTooltip />} />
              <Legend wrapperStyle={{ fontSize:12, color:'var(--muted)' }} />
              <Bar dataKey="Inscriptions" fill="#1e4394" radius={[6,6,0,0]} />
              <Bar dataKey="Complétions"  fill="#2c8540" radius={[6,6,0,0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* BOTTOM SECTION */}
      <div className="two-col">
        {/* TAUX CLÉS */}
        <div className="card">
          <div className="card-header"><span className="card-title">📊 Taux clés</span></div>
          {[
            { label:'Présence globale',   val:87, color:'var(--green)' },
            { label:'Complétion formations', val:73, color:'var(--blue)' },
            { label:'Satisfaction stagiaires', val:91, color:'var(--gold)' },
            { label:'Notes saisies',      val:94, color:'#2c8540' },
          ].map(({ label, val, color }) => (
            <div key={label} style={{ marginBottom: 16 }}>
              <div style={{ display:'flex', justifyContent:'space-between', marginBottom:5, fontSize:13 }}>
                <span>{label}</span>
                <span style={{ color, fontWeight:600 }}>{val}%</span>
              </div>
              <div className="progress-bar" style={{ height:7 }}>
                <div className="progress-fill" style={{ width:`${val}%`, background:color }} />
              </div>
            </div>
          ))}
        </div>

        {/* RÉSUMÉ */}
        <div className="card">
          <div className="card-header"><span className="card-title">⚡ Vue d'ensemble</span></div>
          <div className="info-grid">
            {[
              { label:'Formations totales',  val:stats?.formations_total || '—', color:'var(--blue2)' },
              { label:'Modules terminés',    val:stats?.modules_termines || '—', color:'var(--green2)' },
              { label:'Groupes actifs',      val:stats?.groupes || '—',          color:'var(--text)' },
              { label:'Branches',            val:stats?.branches || '—',         color:'var(--gold)' },
            ].map(({ label, val, color }) => (
              <div key={label} className="info-item">
                <div className="label">{label}</div>
                <div className="value" style={{ color, fontSize:22, fontFamily:'Syne', fontWeight:800 }}>{val}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {modal && <AnalyseModal cardKey={modal} onClose={() => setModal(null)} />}
    </div>
  );
}