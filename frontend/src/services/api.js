
import axios from 'axios'

const api = axios.create({
  baseURL: '/api',
  headers: {
    'Content-Type': 'application/json',
  },
})

// Automatically attach token to every request
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('fixflow_token')

  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }

  return config
})

// Handle authentication errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('fixflow_token')
      localStorage.removeItem('fixflow_user')

      window.location.href = '/login'
    }

    return Promise.reject(error)
  }
)

export default api

// AUTH SERVICES
export const authService = {
  login: (data) => api.post('/auth/login', data),
  register: (data) => api.post('/auth/register', data),
  me: () => api.get('/auth/me'),
}

// COMPLAINT SERVICES
export const complaintService = {
  list: (params) => api.get('/complaints/', { params }),

  get: (id) => api.get(`/complaints/${id}`),

  create: (data) => api.post('/complaints/', data),

  update: (id, data) => api.patch(`/complaints/${id}`, data),

  addNote: (id, data) => api.post(`/complaints/${id}/notes`, data),
}

// USER SERVICES
export const userService = {
  technicians: () => api.get('/users/technicians'),
  customers: () => api.get('/users/customers'),
  all: () => api.get('/users/'),
}

// ANALYTICS SERVICES
export const analyticsService = {
  summary: () => api.get('/analytics/summary'),
  byCategory: () => api.get('/analytics/by-category'),
  byPriority: () => api.get('/analytics/by-priority'),
  byStatus: () => api.get('/analytics/by-status'),
  monthlyTrend: () => api.get('/analytics/monthly-trend'),
  technicianWorkload: () => api.get('/analytics/technician-workload'),
}
