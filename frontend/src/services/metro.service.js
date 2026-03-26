import api from './api'

const unwrap = (response) => response.data.data

export const metroService = {
  getDashboard: async () => unwrap(await api.get('/metro/dashboard')),
  getCatalog: async () => unwrap(await api.get('/metro/catalog')),
  getNotifications: async () => unwrap(await api.get('/metro/notifications')),
  readNotification: async (id) => unwrap(await api.patch(`/metro/notifications/${id}/read`)),

  getPassengerOverview: async () => unwrap(await api.get('/metro/passenger/overview')),
  purchaseTicket: async (payload) => unwrap(await api.post('/metro/passenger/purchase-ticket', payload)),
  topUpBalance: async (payload) => unwrap(await api.post('/metro/passenger/top-up', payload)),

  getStaffOverview: async () => unwrap(await api.get('/metro/staff/overview')),
  validateTicket: async (ticketCode, stationCode) => unwrap(await api.post(`/metro/tickets/${ticketCode}/validate-entry`, { stationCode })),
  reportIncident: async (payload) => unwrap(await api.post('/metro/staff/incidents', payload)),
  updateGateStatus: async (gateId, payload) => unwrap(await api.patch(`/metro/staff/gates/${gateId}`, payload)),

  getInspectorOverview: async () => unwrap(await api.get('/metro/inspector/overview')),
  manualInspection: async (ticketCode, reason) => unwrap(await api.post(`/metro/tickets/${ticketCode}/manual-inspection`, { reason })),
  createViolation: async (payload) => unwrap(await api.post('/metro/inspector/violations', payload)),
  updateViolationStatus: async (id, status) => unwrap(await api.patch(`/metro/inspector/violations/${id}/status`, { status })),
  quickCheck: async (payload) => unwrap(await api.post('/metro/inspector/quick-check', payload)),

  getAdminOverview: async () => unwrap(await api.get('/metro/admin/overview')),
  getReportsAnalytics: async () => unwrap(await api.get('/metro/admin/reports-analytics')),
  getSettings: async () => unwrap(await api.get('/metro/admin/settings')),
  saveSettings: async (payload) => unwrap(await api.patch('/metro/admin/settings', payload)),

  createStation: async (payload) => unwrap(await api.post('/metro/admin/stations', payload)),
  updateStation: async (id, payload) => unwrap(await api.patch(`/metro/admin/stations/${id}`, payload)),
  deleteStation: async (id) => unwrap(await api.delete(`/metro/admin/stations/${id}`)),

  createRoute: async (payload) => unwrap(await api.post('/metro/admin/routes', payload)),
  updateRoute: async (id, payload) => unwrap(await api.patch(`/metro/admin/routes/${id}`, payload)),
  deleteRoute: async (id) => unwrap(await api.delete(`/metro/admin/routes/${id}`)),

  createFare: async (payload) => unwrap(await api.post('/metro/admin/fares', payload)),
  updateFare: async (id, payload) => unwrap(await api.patch(`/metro/admin/fares/${id}`, payload)),
  deleteFare: async (id) => unwrap(await api.delete(`/metro/admin/fares/${id}`)),

  createGate: async (payload) => unwrap(await api.post('/metro/admin/gates', payload)),
  updateGate: async (id, payload) => unwrap(await api.patch(`/metro/admin/gates/${id}`, payload)),
  deleteGate: async (id) => unwrap(await api.delete(`/metro/admin/gates/${id}`))
}

export const userService = {
  getUsers: async (params = {}) => unwrap(await api.get('/users', { params })),
  getUserById: async (userId) => unwrap(await api.get(`/users/${userId}`)),
  updateMe: async (payload) => unwrap(await api.patch('/users/me', payload)),
  createUser: async (payload) => unwrap(await api.post('/users', payload)),
  updateUser: async (userId, payload) => unwrap(await api.patch(`/users/${userId}`, payload)),
  updateUserRole: async (userId, role) => unwrap(await api.patch(`/users/${userId}/role`, { role })),
  updateUserStatus: async (userId, isActive) => unwrap(await api.patch(`/users/${userId}/status`, { isActive })),
  deleteUser: async (userId) => unwrap(await api.delete(`/users/${userId}`))
}

export const reportService = {
  getReports: async () => unwrap(await api.get('/reports')),
  createReport: async (payload) =>
    unwrap(
      await api.post('/reports', payload, {
        headers: {
          'Idempotency-Key': `${payload.title}-${Date.now()}`
        }
      })
    )
}

export default metroService
