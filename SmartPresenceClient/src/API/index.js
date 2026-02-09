import client from '../API/client';

// Helper function to safely extract data from response
const extractData = (response) => {
  // Handle both response.data.data and response.data structures
  if (response?.data?.data) {
    return response.data.data;
  }
  if (response?.data) {
    return response.data;
  }
  return response;
};

// Helper function to get error message
const getErrorMessage = (err) => {
  const apiMessage = err?.response?.data?.message;
  if (apiMessage) return apiMessage;
  
  if (err?.response?.status === 401) return 'Identifiants invalides';
  if (err?.response?.status === 403) return 'Accès refusé';
  if (err?.response?.status === 404) return 'Ressource non trouvée';
  if (err?.response?.status === 409) return 'Cet utilisateur existe déjà';
  if (err?.response?.status === 500) return 'Erreur serveur. Veuillez réessayer';
  
  return err?.message || 'Une erreur est survenue';
};

const authAPI = {
  register: async (full_name, email, password, role) => {
    const response = await client.post('/auth/register', {
      full_name,
      email,
      password,
      role,
    });
    return extractData(response);
  },

  login: async (email, password) => {
    const response = await client.post('/auth/login', { email, password });
    return extractData(response);
  },

  refresh: async (refreshToken) => {
    const response = await client.post('/auth/refresh', { refreshToken });
    return extractData(response);
  },

  changePassword: async (old_password, new_password, new_password_confirm) => {
    const response = await client.patch('/auth/password', {
      old_password,
      new_password,
      new_password_confirm,
    });
    return extractData(response);
  },

  logout: async (refreshToken) => {
    const response = await client.post('/auth/logout', { refresh_token: refreshToken });
    return response.data;
  },
};

const usersAPI = {
  me: async () => {
    const response = await client.get('/users/me');
    return response.data.data;
  },

  updateMe: async (data) => {
    const response = await client.put('/users/me', data);
    return response.data.data;
  },

  all: async (limit = 50, offset = 0) => {
    const response = await client.get(`/users?limit=${limit}&offset=${offset}`);
    return response.data.data;
  },

  byRole: async (role) => {
    const response = await client.get(`/users?role=${role}`);
    return response.data.data;
  },

  getById: async (userId) => {
    const response = await client.get(`/users/${userId}`);
    return response.data.data;
  },

  create: async (data) => {
    const response = await client.post('/users/create-user', data);
    return response.data.data;
  },

  update: async (userId, data) => {
    const response = await client.put(`/users/${userId}`, data);
    return response.data.data;
  },

  delete: async (userId) => {
    const response = await client.delete(`/users/${userId}`);
    return response.data;
  },
};

const coursesAPI = {
  all: async (limit = 50, offset = 0) => {
    const response = await client.get(`/courses?limit=${limit}&offset=${offset}`);
    return response.data.data;
  },

  getById: async (courseId) => {
    const response = await client.get(`/courses/${courseId}`);
    return response.data.data;
  },

  create: async (data) => {
    const response = await client.post('/courses', data);
    return response.data.data;
  },

  update: async (courseId, data) => {
    const response = await client.put(`/courses/${courseId}`, data);
    return response.data.data;
  },

  delete: async (courseId) => {
    const response = await client.delete(`/courses/${courseId}`);
    return response.data;
  },
};

const sessionsAPI = {
  all: async () => {
    const response = await client.get('/sessions');
    return response.data.data;
  },

  byCourse: async (courseId) => {
    const response = await client.get(`/sessions/course/${courseId}`);
    return response.data.data;
  },

  getById: async (sessionId) => {
    const response = await client.get(`/sessions/${sessionId}`);
    return response.data.data;
  },

  create: async (data) => {
    const response = await client.post('/sessions', data);
    return response.data.data;
  },

  update: async (sessionId, data) => {
    const response = await client.put(`/sessions/${sessionId}`, data);
    return response.data.data;
  },

  delete: async (sessionId) => {
    const response = await client.delete(`/sessions/${sessionId}`);
    return response.data;
  },

  generateQR: async (sessionId) => {
    const response = await client.get(`/sessions/${sessionId}/qr`);
    return response.data.data;
  },

  // NOTE: validation is performed by fetching the session's current QR payload
  // and comparing tokens client-side before marking attendance.
  validateQR: async (sessionId, qrToken) => {
    const response = await client.get(`/sessions/${sessionId}/qr`);
    const payload = response.data.data;
    if (!payload || !payload.token) {
      throw new Error('QR payload introuvable');
    }
    if (payload.token !== qrToken) {
      const err = new Error('QR invalide');
      err.response = { status: 400 };
      throw err;
    }
    return payload;
  },

  allForTeacher: async () => {
    const response = await client.get('/sessions');
    return response.data.data;
  },
};

const attendancesAPI = {
  mark: async (sessionId, data) => {
    const formData = new FormData();
    // Ensure sessionId is sent as a string and backend expects qr_code_token
    formData.append('session_id', String(parseInt(sessionId, 10)));
    formData.append('status', data.status);
    formData.append('qr_code_token', data.qr_token);
    if (data.latitude) formData.append('latitude', String(data.latitude));
    if (data.longitude) formData.append('longitude', String(data.longitude));
    if (data.selfie) formData.append('selfie', data.selfie);

    // LOG: See what we're sending
    console.log("=== API MARK ATTENDANCE ===");
    console.log("FormData content:");
    for (let pair of formData.entries()) {
      console.log(`  ${pair[0]}: ${pair[1]}`);
    }

    const response = await client.post('/attendances/mark', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return response.data.data;
  },

  bySession: async (sessionId) => {
    const response = await client.get(`/attendances/session/${sessionId}`);
    return response.data.data;
  },

  byStudent: async (studentId) => {
    const response = await client.get(`/attendances/student/${studentId}`);
    return response.data.data;
  },

  byCourse: async (courseId) => {
    const response = await client.get(`/attendances/course/${courseId}`);
    return response.data.data;
  },

  stats: async () => {
    const response = await client.get('/attendances/stats');
    return response.data.data;
  },

  exportPDF: async (sessionId) => {
    const response = await client.get(`/attendances/export/${sessionId}`, {
      responseType: 'blob',
    });
    return response.data;
  },

  update: async (attendanceId, data) => {
    const response = await client.put(`/attendances/edit/${attendanceId}`, data);
    return response.data.data;
  },
};

const enrollmentsAPI = {
  all: async () => {
    const response = await client.get('/enrollments');
    return response.data.data;
  },

  getById: async (enrollmentId) => {
    const response = await client.get(`/enrollments/${enrollmentId}`);
    return response.data.data;
  },

  create: async (data) => {
    const response = await client.post('/enrollments', data);
    return response.data.data;
  },

  delete: async (enrollmentId) => {
    const response = await client.delete(`/enrollments/${enrollmentId}`);
    return response.data;
  },

  myCourses: async () => {
    const response = await client.get('/enrollments/my-courses');
    return response.data.data;
  },

  byCourse: async (courseId) => {
    try {
      const response = await client.get(`/enrollments/course/${courseId}`);
      return response.data.data || [];
    } catch {
      return [];
    }
  },

  byCourseSafe: async (courseId) => {
    try {
      const response = await client.get(`/enrollments/course/${courseId}`);
      return response.data.data || [];
    } catch {
      return [];
    }
  },
};

const departmentsAPI = {
  all: async () => {
    const response = await client.get('/departments');
    return response.data.data;
  },

  getById: async (departmentId) => {
    const response = await client.get(`/departments/${departmentId}`);
    return response.data.data;
  },

  create: async (data) => {
    const response = await client.post('/departments', data);
    return response.data.data;
  },

  update: async (departmentId, data) => {
    const response = await client.put(`/departments/${departmentId}`, data);
    return response.data.data;
  },

  delete: async (departmentId) => {
    const response = await client.delete(`/departments/${departmentId}`);
    return response.data;
  },
};

const classroomsAPI = {
  all: async () => {
    const response = await client.get('/classrooms');
    return response.data.data;
  },

  getById: async (classroomId) => {
    const response = await client.get(`/classrooms/${classroomId}`);
    return response.data.data;
  },

  create: async (data) => {
    const response = await client.post('/classrooms', data);
    return response.data.data;
  },

  update: async (classroomId, data) => {
    const response = await client.put(`/classrooms/${classroomId}`, data);
    return response.data.data;
  },

  delete: async (classroomId) => {
    const response = await client.delete(`/classrooms/${classroomId}`);
    return response.data;
  },
};

const groupsAPI = {
  all: async () => {
    const response = await client.get('/groups');
    return response.data.data;
  },

  getById: async (groupId) => {
    const response = await client.get(`/groups/${groupId}`);
    return response.data.data;
  },

  create: async (data) => {
    const response = await client.post('/groups', data);
    return response.data.data;
  },

  update: async (groupId, data) => {
    const response = await client.put(`/groups/${groupId}`, data);
    return response.data.data;
  },

  delete: async (groupId) => {
    const response = await client.delete(`/groups/${groupId}`);
    return response.data;
  },
};

const notificationsAPI = {
  all: async () => {
    const response = await client.get('/notifications');
    return response.data.data;
  },

  me: async () => {
    const response = await client.get('/notifications/me');
    return response.data.data;
  },

  create: async (data) => {
    const response = await client.post('/notifications', data);
    return response.data.data;
  },

  markAsRead: async (notificationId) => {
    const response = await client.put(`/notifications/${notificationId}`, {
      is_read: true,
    });
    return response.data;
  },

  delete: async (notificationId) => {
    const response = await client.delete(`/notifications/${notificationId}`);
    return response.data;
  },

  clear: async () => {
    const response = await client.delete('/notifications');
    return response.data;
  },
};

const dashboardAPI = {
  admin: async () => {
    const response = await client.get('/dashboard/admin');
    return response.data.data;
  },

  teacher: async () => {
    const response = await client.get('/dashboard/teacher');
    return response.data.data;
  },

  student: async () => {
    const response = await client.get('/dashboard/student');
    return response.data.data;
  },
};

// Admin API for user and group management
const adminAPI = {
  // Users
  createStudent: async (data) => {
    const response = await client.post('/admin/users/students', data);
    return extractData(response);
  },

  createTeacher: async (data) => {
    const response = await client.post('/admin/users/teachers', data);
    return extractData(response);
  },

  createAdmin: async (data) => {
    const response = await client.post('/admin/users/admins', data);
    return extractData(response);
  },

  listUsers: async (type) => {
    const url = type ? `/admin/users?type=${type}` : '/admin/users';
    const response = await client.get(url);
    return extractData(response);
  },

  getUser: async (id) => {
    const response = await client.get(`/admin/users/${id}`);
    return extractData(response);
  },

  updateUser: async (id, data) => {
    const response = await client.put(`/admin/users/${id}`, data);
    return extractData(response);
  },

  deleteUser: async (id) => {
    const response = await client.delete(`/admin/users/${id}`);
    return extractData(response);
  },

  // Groups
  createGroup: async (data) => {
    const response = await client.post('/admin/groups', data);
    return extractData(response);
  },

  listGroups: async () => {
    const response = await client.get('/admin/groups');
    return extractData(response);
  },

  updateGroup: async (id, data) => {
    const response = await client.put(`/admin/groups/${id}`, data);
    return extractData(response);
  },

  deleteGroup: async (id) => {
    const response = await client.delete(`/admin/groups/${id}`);
    return extractData(response);
  },
};

export {
  authAPI,
  usersAPI,
  coursesAPI,
  sessionsAPI,
  attendancesAPI,
  enrollmentsAPI,
  departmentsAPI,
  classroomsAPI,
  groupsAPI,
  notificationsAPI,
  dashboardAPI,
  adminAPI,
  getErrorMessage,
};
