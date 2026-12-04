import api from './api';

export const listTasks = (params = {}) => api.get('/tasks', { params }).then((r) => r.data.data);
export const getTask = (id) => api.get(`/tasks/${id}`).then((r) => r.data.data);
export const createTask = (data) => api.post('/tasks', data).then((r) => r.data.data);
export const updateTask = (id, data) => api.patch(`/tasks/${id}`, data).then((r) => r.data.data);
export const deleteTask = (id) => api.delete(`/tasks/${id}`);

export const uploadAttachment = (id, file, onProgress) => {
  const form = new FormData();
  form.append('file', file);
  return api
    .post(`/tasks/${id}/attachments`, form, {
      onUploadProgress: (e) => onProgress?.(Math.round((e.loaded * 100) / (e.total || 1))),
    })
    .then((r) => r.data.task);
};
export const deleteAttachment = (id, attId) =>
  api.delete(`/tasks/${id}/attachments/${attId}`).then((r) => r.data.task);
export const attachmentUrl = (id, attId) =>
  `${api.defaults.baseURL}/tasks/${id}/attachments/${attId}/file`;

export const summarise = (id) => api.post(`/tasks/${id}/summary`).then((r) => r.data.data);
export const ask = (id, question) => api.post(`/tasks/${id}/ask`, { question }).then((r) => r.data.data);

export const listActivity = (params = {}) => api.get('/activity', { params }).then((r) => r.data.data);
