import api from '../api/axios';

export async function getAdminSummary() {
  const res = await api.get('/admin/summary');
  return res.data;
}

export async function listUsers(params = {}) {
  const res = await api.get('/admin/users', { params });
  return res.data;
}

export async function createUser(payload) {
  const res = await api.post('/admin/users', payload);
  return res.data;
}

export async function updateUser(id, payload) {
  const res = await api.put(`/admin/users/${id}`, payload);
  return res.data;
}

export async function deleteUser(id) {
  const res = await api.delete(`/admin/users/${id}`);
  return res.data;
}

export async function blockUser(id, reason = '') {
  const res = await api.patch(`/admin/users/${id}/block`, { reason });
  return res.data;
}

export async function unblockUser(id) {
  const res = await api.patch(`/admin/users/${id}/unblock`);
  return res.data;
}

export async function resetUserPassword(id, newPassword) {
  const res = await api.patch(`/admin/users/${id}/reset-password`, { newPassword });
  return res.data;
}


export async function listCourses() {
  const res = await api.get('/admin/courses');
  return res.data;
}

export async function topCourses(limit = 5) {
  const res = await api.get('/admin/courses/top', { params: { limit } });
  return res.data;
}

export async function deleteCourse(id) {
  const res = await api.delete(`/admin/courses/${id}`);
  return res.data;
}

export async function listFeedbacks() {
  const res = await api.get('/admin/feedbacks');
  return res.data;
}

export async function deleteFeedback(id) {
  const res = await api.delete(`/admin/feedbacks/${id}`);
  return res.data;
}

export async function listActivities(limit = 50) {
  const res = await api.get('/admin/activity', { params: { limit } });
  return res.data;
}

export async function getAdminProfile() {
  const res = await api.get('/admin/profile');
  return res.data;
}

export async function updateAdminProfile(payload) {
  const res = await api.put('/admin/profile', payload);
  return res.data;
}

export async function changeAdminPassword(payload) {
  const res = await api.patch('/admin/profile/password', payload);
  return res.data;
}
