import axios from "axios";
// Création d'une instance Axios avec configuration centralisée
const api = axios.create({
  baseURL: "http://localhost:4000/api", 
  timeout: 10000, 
});

// Intercepteur de requêtes : ajoute automatiquement le token JWT
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("token"); 
    if (token) {
      config.headers.Authorization = `Bearer ${token}`; // ajoute le header
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Intercepteur de réponses : gestion des erreurs globales
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response) {
      const { status } = error.response;
      if (status === 401 || status === 403) {
        localStorage.removeItem("token");
        window.location.href = "/login";
      }
    }
    return Promise.reject(error);
  }
);

export default api;
