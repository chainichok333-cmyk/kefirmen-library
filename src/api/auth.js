import client from './client';

export const authApi = {
  login: (email, password) => client.post('/auth/login', { email, password }).then((r) => r.data),
  changePassword: (payload) => client.post('/me/password', payload).then((r) => r.data),
  myLoans: () => client.get('/me/loans').then((r) => r.data),
  updateAvatar: (avatar) => client.patch('/me/avatar', { avatar }).then((r) => r.data),
};
