import api from './api';

export const signup = (payload) => api.post('/auth/signup', payload).then((r) => r.data.user);
export const login = (payload) => api.post('/auth/login', payload).then((r) => r.data.user);
export const logout = () => api.post('/auth/logout');
export const me = () => api.get('/auth/me').then((r) => r.data.user);
