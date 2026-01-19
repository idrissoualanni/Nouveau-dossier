// src/services/authService.js
import apiClient from "../utils/apiClient";
import { setToken } from "../utils/auth";

const authService = {
  register: async (userData) => {
    // ⚡ userData doit contenir { nom, email, password }
    const res = await apiClient.post("/auth/register", userData);
    if (res.token) {
      setToken(res.token); // stocke le token si renvoyé
    }
    return res;
  },

  login: async (credentials) => {
    // ⚡ login attend { email, password }
    const res = await apiClient.post("/auth/login", credentials);
    if (res.token) {
      setToken(res.token);
    }
    return res;
  },

  getProfile: async () => {
    return await apiClient.get("/auth/profile");
  },
};

export default authService;
