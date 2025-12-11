import api from './api';

export const userService = {
  getOfficers: async () => {
    const response = await api.get('/users/officers');
    return response.data;
  },

  updateProfile: async (userData) => {
    const response = await api.put('/users/profile', userData);
    return response.data;
  }
};