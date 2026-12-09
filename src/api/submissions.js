import client from './client';

const toFormData = (values) => {
  const form = new FormData();
  Object.entries(values).forEach(([key, value]) => {
    if (value !== null && value !== undefined) form.append(key, value);
  });
  return form;
};

export const submissionsApi = {
  mine: () => client.get('/me/submissions').then((r) => r.data),
  create: (values) => client.post('/me/submissions', toFormData(values)).then((r) => r.data),
  remove: (id) => client.delete(`/me/submissions/${id}`).then((r) => r.data),
  all: () => client.get('/admin/submissions').then((r) => r.data),
  approve: (id) => client.post(`/admin/submissions/${id}/approve`).then((r) => r.data),
  reject: (id, reason) =>
    client.post(`/admin/submissions/${id}/reject`, { reason }).then((r) => r.data),
};
