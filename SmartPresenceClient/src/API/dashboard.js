import client from './client';

export const getAdminDashboard = (token) =>
  client.request('/api/dashboard/admin', { token });

export const getTeacherDashboard = (token) =>
  client.request('/api/dashboard/teacher', { token });

export const getStudentDashboard = (token) =>
  client.request('/api/dashboard/student', { token });
