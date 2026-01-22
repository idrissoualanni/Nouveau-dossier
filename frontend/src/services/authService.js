import apiClient from "../utils/apiClient";
import { setToken, getToken } from "../utils/auth";

const authService = {
  register: async (userData) => {
    const res = await apiClient.post("/auth/register", userData);
    // Axios met la réponse dans res.data. On gère les deux cas par sécurité.
    const token = res.data?.token || res.token;
    if (token) {
      setToken(token);
    }
    return res.data || res;
  },

  login: async (credentials) => {
    const res = await apiClient.post("/auth/login", credentials);
    // CORRECTION : Lecture correcte du token dans la réponse Axios
    const token = res.data?.token || res.token;
    if (token) {
      setToken(token);
    }
    return res.data || res;
  },

  getProfile: async () => {
    const token = getToken();
    // CORRECTION : Ajout explicite du header Authorization
    const config = {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    };
    const res = await apiClient.get("/auth/profile", config);
    return res.data || res;
  },
};

export default authService;
