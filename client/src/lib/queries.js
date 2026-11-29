import { api } from './api';

// Central query keys + fetchers. Every response is unwrapped from the API
// envelope { success, data } exactly once, here.
export const queryKeys = {
  categories: ['categories'],
  category: (slug) => ['categories', 'detail', slug],
  tags: ['tags'],
  tools: (params) => ['tools', 'list', params],
  trending: (limit) => ['tools', 'trending', limit],
  tool: (slug) => ['tool', slug],
  reviews: (slug, page) => ['reviews', slug, page],
  alternatives: (slug, limit) => ['alternatives', slug, limit],
  compare: (slugs) => ['compare', slugs],
  favorites: (page) => ['me', 'favorites', page],
  mySubmissions: (params) => ['me', 'submissions', params],
  myReviews: (page) => ['me', 'reviews', page],
  adminStats: ['admin', 'stats'],
  adminQueue: (params) => ['admin', 'submissions', params],
  adminCategories: ['admin', 'categories'],
  adminUsers: (params) => ['admin', 'users', params],
};

const unwrap = (res) => res.data.data;

export const fetchCategories = () => api.get('/categories').then((r) => unwrap(r).categories);
export const fetchCategory = (slug) => api.get(`/categories/${slug}`).then((r) => unwrap(r).category);
export const fetchTags = () => api.get('/tags').then((r) => unwrap(r).tags);

// params: { page, limit, q, category, tag, pricing, freeTrial, minRating, sort }
// Undefined entries are dropped by axios; the API validates the rest.
export const fetchTools = (params) => api.get('/tools', { params }).then(unwrap);
export const fetchTrending = (limit = 6) =>
  api.get('/tools/trending', { params: { limit } }).then((r) => unwrap(r).tools);
export const fetchTool = (slug) => api.get(`/tools/${slug}`).then((r) => unwrap(r).tool);
export const fetchReviews = (slug, page = 1, limit = 5) =>
  api.get(`/tools/${slug}/reviews`, { params: { page, limit } }).then(unwrap);
export const fetchAlternatives = (slug, limit = 6) =>
  api.get(`/tools/${slug}/alternatives`, { params: { limit } }).then(unwrap);

export const submitTool = (payload) => api.post('/tools', payload).then((r) => unwrap(r).tool);

// --- password reset: POST /auth/forgot-password + /auth/reset-password ----
// Both answer { success, message } with no data payload.
export const requestPasswordReset = (email) => api.post('/auth/forgot-password', { email });
export const resetPassword = (token, password) => api.post('/auth/reset-password', { token, password });
export const createReview = (slug, payload) =>
  api.post(`/tools/${slug}/reviews`, payload).then(unwrap);
export const recordClick = (slug) => api.post(`/tools/${slug}/click`).then(unwrap);

// POST /uploads — multipart with a `file` field and kind=logo|screenshot.
export const uploadImage = (file, kind) => {
  const body = new FormData();
  body.append('file', file);
  body.append('kind', kind);
  return api
    .post('/uploads', body, { headers: { 'Content-Type': 'multipart/form-data' } })
    .then(unwrap);
};

// --- compare: GET /tools/compare?slugs=a,b,c (2..4 approved tools) ---------
export const fetchCompare = (slugs) =>
  api.get('/tools/compare', { params: { slugs: slugs.join(',') } }).then(unwrap);

// --- dashboard: favorites / submissions / my reviews / profile ------------
export const fetchFavorites = (page = 1, limit = 12) =>
  api.get('/users/me/favorites', { params: { page, limit } }).then(unwrap);
export const addFavorite = (slug) => api.post(`/tools/${slug}/favorite`).then(unwrap);
export const removeFavorite = (slug) => api.delete(`/tools/${slug}/favorite`).then(unwrap);
export const fetchMySubmissions = ({ page = 1, status } = {}) =>
  api.get('/users/me/submissions', { params: { page, limit: 10, ...(status && { status }) } }).then(unwrap);
export const fetchMyReviews = (page = 1, limit = 10) =>
  api.get('/users/me/reviews', { params: { page, limit } }).then(unwrap);
export const updateProfile = (data) => api.patch('/users/me', data).then((r) => unwrap(r).user);
export const updateReview = (id, data) => api.patch(`/reviews/${id}`, data).then((r) => unwrap(r).review);
export const deleteReview = (id) => api.delete(`/reviews/${id}`).then(unwrap);
export const deleteTool = (id) => api.delete(`/tools/${id}`).then(unwrap);

// --- admin panel -----------------------------------------------------------
export const fetchAdminStats = () => api.get('/admin/stats').then(unwrap);
export const fetchAdminQueue = ({ page = 1, status } = {}) =>
  api.get('/admin/submissions', { params: { page, limit: 10, ...(status && { status }) } }).then(unwrap);
export const approveSubmission = (id) => api.post(`/admin/submissions/${id}/approve`).then(unwrap);
export const rejectSubmission = (id, adminNote) =>
  api.post(`/admin/submissions/${id}/reject`, adminNote ? { adminNote } : {}).then(unwrap);
export const fetchAdminCategories = () => api.get('/admin/categories').then((r) => unwrap(r).categories);
export const createCategory = (data) => api.post('/admin/categories', data).then((r) => unwrap(r).category);
export const updateCategory = (id, data) => api.patch(`/admin/categories/${id}`, data).then((r) => unwrap(r).category);
export const deleteCategory = (id) => api.delete(`/admin/categories/${id}`).then(unwrap);
export const fetchAdminUsers = ({ page = 1, q } = {}) =>
  api.get('/admin/users', { params: { page, limit: 10, ...(q && { q }) } }).then(unwrap);
export const updateUserRole = (id, role) => api.patch(`/admin/users/${id}`, { role }).then((r) => unwrap(r).user);