import api from './api';

export const listUsers = (page = 1, limit = 10) =>
  api.get('/admin/users', { params: { page, limit } }).then((r) => r.data);
