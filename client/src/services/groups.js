import api from "./api";

export const groupsApi = {
  list: () => api.get("/groups"),
  create: (data) => api.post("/groups", data),
  get: (id) => api.get(`/groups/${id}`),
  update: (id, data) => api.put(`/groups/${id}`, data),
  remove: (id, confirmName) => api.delete(`/groups/${id}`, { data: { confirmName } }),
  members: (id) => api.get(`/groups/${id}/members`),
  removeMember: (id, userId) => api.delete(`/groups/${id}/members/${userId}`),
  invite: (id, email) => api.post(`/groups/${id}/invitations`, { email }),
  searchUsers: (q) => api.get(`/groups/users/search`, { params: { q } }),

  expenses: (id, params) => api.get(`/groups/${id}/expenses`, { params }),
  addExpense: (id, data) => api.post(`/groups/${id}/expenses`, data),
  balances: (id) => api.get(`/groups/${id}/balances`),

  payments: (id) => api.get(`/groups/${id}/payments`),
  addPayment: (id, data) => api.post(`/groups/${id}/payments`, data),

  activity: (id, params) => api.get(`/groups/${id}/activity`, { params }),
  analytics: (id, params) => api.get(`/groups/${id}/analytics`, { params }),
};

export const expensesApi = {
  get: (id) => api.get(`/expenses/${id}`),
  update: (id, data) => api.put(`/expenses/${id}`, data),
  remove: (id) => api.delete(`/expenses/${id}`),
};

export const invitationsApi = {
  get: (token) => api.get(`/invitations/${token}`),
  accept: (token) => api.post(`/invitations/${token}/join`),
  decline: (token) => api.post(`/invitations/${token}/decline`),
};

export const balancesApi = {
  mine: () => api.get("/balances"),
};

export const activityApi = {
  mine: (params) => api.get("/activity", { params }),
};

export const friendsApi = {
  list: () => api.get("/friends"),
  requests: () => api.get("/friends/requests"),
  send: (userId) => api.post("/friends", { userId }),
  respond: (id, accept) => api.patch(`/friends/requests/${id}`, { accept }),
  remove: (id) => api.delete(`/friends/${id}`),
  profile: (id) => api.get(`/friends/${id}/profile`),
};

export const notificationsApi = {
  list: () => api.get("/notifications"),
  markRead: (id) => api.patch(`/notifications/${id}/read`),
  markAllRead: () => api.patch("/notifications/read-all"),
};

export const userApi = {
  update: (data) => api.put("/users/me", data),
  changePassword: (data) => api.put("/users/me/password", data),
};
