import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { notificationsAPI } from '../services/api';

export default function Topbar({ title }) {
  const [unread, setUnread] = useState(0);
  const [search, setSearch] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    notificationsAPI.getUnread()
      .then(r => setUnread(r.data?.count || 0))
      .catch(() => {});
  }, []);

  return (
    <div className="topbar">
      {/* OFPPT mini stripe on left */}
      <div style={{
        width:4, height:32, borderRadius:4,
        background:'linear-gradient(to bottom, #2c8540, #1e4394)',
        marginRight:4
      }} />

      <h1>{title}</h1>

      {/* SEARCH */}
      <div className="topbar-search">
        <span>🔍</span>
        <input
          placeholder="Rechercher…"
          value={search}
          onChange={e => setSearch(e.target.value)}
        />
      </div>

      {/* NOTIFICATION BELL */}
      <div className="notif-btn" onClick={() => navigate('/notifications')} title="Notifications">
        🔔
        {unread > 0 && <span className="notif-dot" />}
      </div>
    </div>
  );
}