// Sauvegarde du token JWT
export const setToken = (token) => {
  localStorage.setItem("token", token);
};

// Récupération du token
export const getToken = () => {
  return localStorage.getItem("token");
};

// Suppression du token (logout)
export const removeToken = () => {
  localStorage.removeItem("token");
};

// Vérifie si l’utilisateur est connecté
export const isAuthenticated = () => {
  const token = getToken();
  return !!token; // true si token existe
};
