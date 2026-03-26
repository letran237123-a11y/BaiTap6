import api from './api'

const unwrap = (response) => response.data.data

export const authService = {
  login: async (payload) => unwrap(await api.post('/auth/login', payload)),
  register: async (payload) => unwrap(await api.post('/auth/register', payload)),
  logout: async () => {
    const refreshToken = localStorage.getItem('refreshToken')
    try {
      await api.post('/auth/logout', { refreshToken })
    } finally {
      localStorage.removeItem('accessToken')
      localStorage.removeItem('refreshToken')
    }
  },
  getCurrentUser: async () => unwrap(await api.get('/users/me')),
  refreshToken: async (refreshToken) => unwrap(await api.post('/auth/refresh-token', { refreshToken })),
  forgotPassword: async (email) => unwrap(await api.post('/auth/forgot-password', { email })),
  resetPassword: async (payload) => unwrap(await api.post('/auth/reset-password', payload)),
  changePassword: async (payload) => unwrap(await api.post('/auth/change-password', payload)),
  setupTwoFactor: async () => unwrap(await api.post('/auth/2fa/setup')),
  verifyTwoFactor: async (otpCode) => unwrap(await api.post('/auth/2fa/verify', { otpCode })),
  getSessions: async () => unwrap(await api.get('/auth/sessions')),
  revokeSession: async (sessionId) => unwrap(await api.delete(`/auth/sessions/${sessionId}`)),
  adminResetPassword: async (userId) => unwrap(await api.post(`/auth/admin/users/${userId}/reset-password`))
}

export default authService
