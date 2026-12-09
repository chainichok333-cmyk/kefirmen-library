import client from './client';

export const notificationsApi = {
  list: () => client.get('/notifications').then((r) => r.data),
  markRead: (id) => client.post(`/notifications/${id}/read`).then((r) => r.data),
  markAllRead: () => client.post('/notifications/read-all').then((r) => r.data),
  remove: (id) => client.delete(`/notifications/${id}`).then((r) => r.data),
};
