import client from './client';

const get = (url, params) => client.get(url, { params }).then((r) => r.data);
const send = (method, url, data) => client({ method, url, data }).then((r) => r.data);

const toFormData = (values) => {
  const form = new FormData();
  Object.entries(values).forEach(([key, value]) => {
    if (value !== null && value !== undefined) form.append(key, value);
  });
  return form;
};

export const adminApi = {
  stats: () => get('/admin/stats'),
  saveBook: (id, values) =>
    send(id ? 'put' : 'post', id ? `/admin/books/${id}` : '/admin/books', toFormData(values)),
  deleteBook: (id) => send('delete', `/admin/books/${id}`),
  saveCategory: (id, name) =>
    send(id ? 'put' : 'post', id ? `/admin/categories/${id}` : '/admin/categories', { name }),
  deleteCategory: (id) => send('delete', `/admin/categories/${id}`),
  students: (params) => get('/admin/students', params),
  student: (id) => get(`/admin/students/${id}`),
  createStudent: (values) => send('post', '/admin/students', values),
  setBlocked: (id, blocked) => send('patch', `/admin/students/${id}/block`, { blocked }),
  loans: () => get('/admin/loans'),
  issueLoan: (values) => send('post', '/admin/loans', values),
  returnLoan: (id) => send('post', `/admin/loans/${id}/return`),
  debtors: () => get('/admin/debtors'),
  payFine: (id) => send('post', `/admin/loans/${id}/pay-fine`),
};
