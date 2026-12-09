import client from './client';

const get = (url, params) => client.get(url, { params }).then((r) => r.data);

export const booksApi = {
  list: (params) => get('/books', params),
  byId: (id) => get(`/books/${id}`),
  byQr: (code) => get(`/books/qr/${code}`),
};

export const categoriesApi = { list: () => get('/categories') };
