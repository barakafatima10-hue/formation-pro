import axios from 'axios';

// ─── BASE URL ────────────────────────────────────────────────────────────────
const BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:8000/api';

// ─── AXIOS INSTANCE ──────────────────────────────────────────────────────────
const api = axios.create({ baseURL: BASE_URL });

// Attach token to every request automatically
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('fp_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Global error handler → logout on 401
api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem('fp_token');
      localStorage.removeItem('fp_user');
      window.location.href = '/login';
    }
    return Promise.reject(err);
  }
);

// ─── AUTH ─────────────────────────────────────────────────────────────────────
export const authAPI = {
  login:  (credentials) => api.post('/auth/login', credentials),
  logout: ()            => api.post('/auth/logout'),
  me:     ()            => api.get('/auth/me'),
};

// ─── DASHBOARD ────────────────────────────────────────────────────────────────
export const dashboardAPI = {
  // Returns: { stagiaires, formateurs, formations_actives, modules, inscriptions_par_mois[] }
  getStats:             ()       => api.get('/dashboard/stats'),
  getInscriptionsChart: (year)   => api.get('/dashboard/inscriptions', { params: { year } }),
};

// ─── UTILISATEURS ─────────────────────────────────────────────────────────────
export const utilisateursAPI = {
  getAll:   (params) => api.get('/utilisateurs', { params }),           // page, search, role
  getOne:   (id)     => api.get(`/utilisateurs/${id}`),
  create:   (data)   => api.post('/utilisateurs', data),
  update:   (id, d)  => api.put(`/utilisateurs/${id}`, d),
  delete:   (id)     => api.delete(`/utilisateurs/${id}`),
  toggle:   (id)     => api.patch(`/utilisateurs/${id}/toggle-status`),
};

// ─── FORMATIONS ───────────────────────────────────────────────────────────────
export const formationsAPI = {
  // Returns formations grouped by branch with their modules
  getGroupedByBranch: (params) => api.get('/formations/by-branch', { params }),
  getAll:     (params) => api.get('/formations', { params }),           // page, search, statut
  getOne:     (id)     => api.get(`/formations/${id}`),
  getModules: (id)     => api.get(`/formations/${id}/modules`),
  create:     (data)   => api.post('/formations', data),
  update:     (id, d)  => api.put(`/formations/${id}`, d),
  delete:     (id)     => api.delete(`/formations/${id}`),
};

// ─── MODULES ──────────────────────────────────────────────────────────────────
export const modulesAPI = {
  getAll:    (params) => api.get('/modules', { params }),
  getOne:    (id)     => api.get(`/modules/${id}`),
  create:    (data)   => api.post('/modules', data),
  update:    (id, d)  => api.put(`/modules/${id}`, d),
  delete:    (id)     => api.delete(`/modules/${id}`),
  // Formateur: marquer module terminé + saisir notes
  terminer:  (id, d)  => api.patch(`/modules/${id}/terminer`, d),
};

// ─── BRANCHES ────────────────────────────────────────────────────────────────
export const branchesAPI = {
  getAll: () => api.get('/branches'),
};

// ─── GROUPES ─────────────────────────────────────────────────────────────────
export const groupesAPI = {
  getAll:   (params) => api.get('/groupes', { params }),                // branch_id
  getOne:   (id)     => api.get(`/groupes/${id}`),
};

// ─── FORMATEURS ───────────────────────────────────────────────────────────────
export const formateursAPI = {
  getAll:       (params) => api.get('/formateurs', { params }),         // page, branch_id, search
  getOne:       (id)     => api.get(`/formateurs/${id}`),
  // Profile formateur: groupes, stagiaires, modules assignés, notes saisies, présences
  getProfile:   (id)     => api.get(`/formateurs/${id}/profile`),
  getGroupes:   (id)     => api.get(`/formateurs/${id}/groupes`),
  getStagiaires:(id)     => api.get(`/formateurs/${id}/stagiaires`),
  getActivite:  (id)     => api.get(`/formateurs/${id}/activite`),      // notes, présences, modules terminés
};

// ─── STAGIAIRES ───────────────────────────────────────────────────────────────
export const stagiairesAPI = {
  getAll:    (params) => api.get('/stagiaires', { params }),            // page, branch_id, groupe_id, search
  getOne:    (id)     => api.get(`/stagiaires/${id}`),
  getNotes:  (id)     => api.get(`/stagiaires/${id}/notes`),
  getAbsences:(id)    => api.get(`/stagiaires/${id}/absences`),
};

// ─── NOTES ────────────────────────────────────────────────────────────────────
export const notesAPI = {
  create:  (data) => api.post('/notes', data),
  update:  (id, d) => api.put(`/notes/${id}`, d),
  delete:  (id)    => api.delete(`/notes/${id}`),
};

// ─── PRÉSENCES ────────────────────────────────────────────────────────────────
export const presencesAPI = {
  create:  (data) => api.post('/presences', data),
  update:  (id, d) => api.put(`/presences/${id}`, d),
  // Get présences for a seance / module
  getByModule: (moduleId, params) => api.get(`/modules/${moduleId}/presences`, { params }),
};

// ─── NOTIFICATIONS ────────────────────────────────────────────────────────────
export const notificationsAPI = {
  getAll:      (params) => api.get('/notifications', { params }),       // page, type, destinataire
  getUnread:   ()        => api.get('/notifications/unread'),
  markRead:    (id)      => api.patch(`/notifications/${id}/read`),
  markAllRead: ()        => api.patch('/notifications/read-all'),
  send:        (data)    => api.post('/notifications/send', data),
  // Rappels automatiques: date_fin modules + saisie notes
  getRappels:  ()        => api.get('/notifications/rappels'),
};

// ─── RAPPORTS ─────────────────────────────────────────────────────────────────
export const rapportsAPI = {
  getGenerales: (year)   => api.get('/rapports/generales',  { params: { year } }),
  getResultats: (params) => api.get('/rapports/resultats',  { params }),          // year, branch_id
  getPresences: (params) => api.get('/rapports/presences',  { params }),          // year, branch_id
  getFormateurs:(params) => api.get('/rapports/formateurs', { params }),          // year
  getModules:   (params) => api.get('/rapports/modules',    { params }),          // year, statut
  getAnnees:    ()        => api.get('/rapports/annees'),                         // liste 2022→2026
  exportPDF:    (type, params) => api.get(`/rapports/export/pdf/${type}`,  { params, responseType: 'blob' }),
  exportExcel:  (type, params) => api.get(`/rapports/export/excel/${type}`,{ params, responseType: 'blob' }),
};

// ─── PARAMETRES ───────────────────────────────────────────────────────────────
export const parametresAPI = {
  getProfile:    ()      => api.get('/parametres/profile'),
  updateProfile: (data)  => api.put('/parametres/profile', data),
  updatePassword:(data)  => api.put('/parametres/password', data),
  getSettings:   ()      => api.get('/parametres/settings'),
  updateSettings:(data)  => api.put('/parametres/settings', data),
};

export default api;