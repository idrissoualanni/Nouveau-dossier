import api from '../utils/axios';

const register = (nom, email, password) => {
  return api.post('/auth/register', { nom, email, password });
};

const login = (email, password) => {
  return api.post('/auth/login', { email, password });
};

const logout = () => {
  localStorage.removeItem('token');
};

const isAuthenticated = () => {
  return localStorage.getItem('token') ? true : false;
};

export const authService = {
  register,
  login,
  logout,
  isAuthenticated,
};
