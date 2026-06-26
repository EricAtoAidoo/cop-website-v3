// src/api/client.js
import axios from 'axios';

const API = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
  withCredentials: true,
});

API.interceptors.request.use(cfg => {
  const token = localStorage.getItem('cop_token');
  if (token) cfg.headers.Authorization = `Bearer ${token}`;
  return cfg;
});

API.interceptors.response.use(
  r => r,
  err => {
    if (err.response?.status === 401) {
      localStorage.removeItem('cop_token');
      localStorage.removeItem('cop_user');
      window.location.href = '/admin-login';
    }
    return Promise.reject(err);
  }
);

export default API;

export const auth = {
  login:          d => API.post('/auth/login', d),
  createAdmin:    d => API.post('/auth/create-admin', d),
  me:             ()=> API.get('/auth/me'),
  password:       d => API.put('/auth/password', d),
  forgotPassword: d => API.post('/auth/forgot-password', d),
  resetPassword:  d => API.post('/auth/reset-password', d),
};
export const menus = {
  getPublic: ()       => API.get('/menus'),
  getAll:    ()       => API.get('/menus/all'),
  getSlug:   slug     => API.get(`/menus/${slug}`),
  create:    d        => API.post('/menus', d),
  update:    (id,d)   => API.put(`/menus/${id}`, d),
  reorder:   items    => API.patch('/menus/reorder', { items }),
  delete:    id       => API.delete(`/menus/${id}`),
};

export const content = {
  getPages:            p    => API.get('/pages', { params: p }),
  getAllPages:          ()   => API.get('/pages/all'),
  createPage:          d    => API.post('/pages', d),
  updatePage:          (id,d)=> API.put(`/pages/${id}`, d),
  deletePage:          id   => API.delete(`/pages/${id}`),

  getAnnouncements:    p    => API.get('/announcements', { params: p }),
  getAllAnnouncements:  ()   => API.get('/announcements/all'),
  createAnnouncement:  d    => API.post('/announcements', d),
  updateAnnouncement:  (id,d)=> API.put(`/announcements/${id}`, d),
  deleteAnnouncement:  id   => API.delete(`/announcements/${id}`),

  getEvents:           p    => API.get('/events', { params: p }),
  getAllEvents:         ()   => API.get('/events/all'),
  createEvent:         d    => API.post('/events', d),
  updateEvent:         (id,d)=> API.put(`/events/${id}`, d),
  deleteEvent:         id   => API.delete(`/events/${id}`),

  getSermons:          p    => API.get('/sermons', { params: p }),
  getAllSermons:        ()   => API.get('/sermons/all'),
  createSermon:        d    => API.post('/sermons', d),
  updateSermon:        (id,d)=> API.put(`/sermons/${id}`, d),
  deleteSermon:        id   => API.delete(`/sermons/${id}`),

  getGallery:          p    => API.get('/gallery', { params: p }),
  createGallery:       d    => API.post('/gallery', d),
  deleteGallery:       id   => API.delete(`/gallery/${id}`),

  getDocuments:        p    => API.get('/documents', { params: p }),
  getAllDocuments:      ()   => API.get('/documents/all'),
  createDocument:      d    => API.post('/documents', d),
  deleteDocument:      id   => API.delete(`/documents/${id}`),

  getArticles:         p    => API.get('/articles', { params: p }),
  getAllArticles:       ()   => API.get('/articles/all'),
  createArticle:       d    => API.post('/articles', d),
  updateArticle:       (id,d)=> API.put(`/articles/${id}`, d),
  deleteArticle:       id   => API.delete(`/articles/${id}`),

  sendContact:         d    => API.post('/contact', d),
  getMessages:         ()   => API.get('/contact'),
  markRead:            id   => API.patch(`/contact/${id}/read`),

  getSettings:         ()   => API.get('/settings'),
  saveSettings:        d    => API.put('/settings', d),

  getUsers:            ()   => API.get('/users'),
  setRole:             (id,role) => API.put(`/users/${id}/role`, { role }),
  setStatus:           (id,v)   => API.patch(`/users/${id}/status`, { is_active: v }),
  deleteUser:          id   => API.delete(`/users/${id}`),

  getStats:            ()   => API.get('/stats'),
};

export const media = {
  upload: (formData, onProgress) => API.post('/media/upload', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
    onUploadProgress: p => onProgress && onProgress(Math.round(p.loaded * 100 / p.total)),
  }),
  getAll: params => API.get('/media', { params }),
  delete: id     => API.delete(`/media/${id}`),
};
