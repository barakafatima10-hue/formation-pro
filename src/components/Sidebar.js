import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

// OFPPT Logo SVG inline
const OFPPTLogo = ({ size = 52 }) => (
  <svg width={size} height={size * 0.65} viewBox="0 0 80 52" fill="none" xmlns="http://www.w3.org/2000/svg">
    {/* Green diamond */}
    <g transform="translate(0,6)">
      <rect x="14" y="0"  width="18" height="18" rx="2" transform="rotate(45 14 0)"  fill="#2c8540" />
    </g>
    {/* Gray diamond */}
    <g transform="translate(28,6)">
      <rect x="14" y="0"  width="18" height="18" rx="2" transform="rotate(45 14 0)"  fill="#8b8d8e" />
    </g>
    {/* Blue diamond */}
    <g transform="translate(56,6)">
      <rect x="14" y="0"  width="18" height="18" rx="2" transform="rotate(45 14 0)"  fill="#1e4394" />
    </g>
  </svg>
);

const NAV_ITEMS = [
  { section: 'PRINCIPAL' },
  { to: '/',              icon: '🏠', label: 'Tableau de bord' },
  { section: 'GESTION' },
  { to: '/formations',    icon: '📚', label: 'Formations'       },
  { to: '/formateurs',    icon: '🧑‍🏫', label: 'Formateurs'      },
  { to: '/stagiaires',    icon: '🧑‍🎓', label: 'Stagiaires'      },
  { to: '/utilisateurs',  icon: '👥', label: 'Utilisateurs'     },
  { section: 'OUTILS' },
  { to: '/notifications', icon: '🔔', label: 'Notifications', badge: true },
  { to: '/rapports',      icon: '📊', label: 'Rapports'         },
  { to: '/parametres',    icon: '⚙️', label: 'Paramètres'       },
];

const ROLE_LABELS = {
  admin:     '👑 Administrateur',
  directeur: '🎖️ Directeur',
  formateur: '🧑‍🏫 Formateur',
  stagiaire: '🧑‍🎓 Stagiaire',
};

export default function Sidebar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => { logout(); navigate('/login'); };

  const initials = user
    ? ((user.prenom?.[0] || '') + (user.nom?.[0] || '')).toUpperCase()
    : 'AD';

  return (
    <aside className="sidebar">
      {/* OFPPT LOGO + STRIPE */}
      <div className="ofppt-stripe" />
      <div className="sidebar-logo">
        <OFPPTLogo size={56} />
        <span className="brand">OFPPT</span>
        <div className="sub">Formation Professionnelle</div>
      </div>

      {/* ADMIN BADGE */}
      <div className="admin-badge">
        <div className="admin-avatar">{initials}</div>
        <div>
          <div className="admin-name">
            {user ? `${user.prenom} ${user.nom}` : 'Administrateur'}
          </div>
          <div className="admin-role">
            {ROLE_LABELS[user?.role] || '👤 Utilisateur'}
          </div>
        </div>
      </div>

      {/* NAV LINKS */}
      <nav>
        {NAV_ITEMS.map((item, i) => {
          if (item.section) {
            return <div key={i} className="nav-section">{item.section}</div>;
          }
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              className={({ isActive }) => `nav-item${isActive ? ' active' : ''}`}
            >
              <span className="nav-icon">{item.icon}</span>
              <span>{item.label}</span>
              {item.badge && (
                <span className="nav-badge" id="sidebar-notif-count" style={{ display: 'none' }}>
                  0
                </span>
              )}
            </NavLink>
          );
        })}

        {/* LOGOUT */}
        <div style={{ paddingTop: 16, borderTop: '1px solid var(--border)', marginTop: 12 }}>
          <div className="nav-item" onClick={handleLogout} style={{ color: 'var(--red)' }}>
            <span className="nav-icon">🚪</span>
            <span>Déconnexion</span>
          </div>
        </div>
      </nav>

      {/* FOOTER */}
      <div style={{ padding: '12px 16px', borderTop: '1px solid var(--border)', fontSize: 10, color: 'var(--muted)', textAlign: 'center' }}>
        OFPPT © {new Date().getFullYear()}
      </div>
    </aside>
  );
}