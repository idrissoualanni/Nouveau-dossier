import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import authService from "../services/authService";
import { removeToken, getToken } from "../utils/auth";

export default function Dashboard() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchProfile = async () => {
      // Vérifie si un token existe au chargement.
      if (!getToken()) {
        navigate("/login");
        return;
      }

      try {
        const data = await authService.getProfile();
        setUser(data.user || data); // S'adapte si la réponse est { user: {...} } ou {...}
      } catch (err) {
        // L'intercepteur Axios gère déjà la redirection pour les erreurs 401/403.
        // On se contente de logger l'erreur pour le débogage.
        console.error("Erreur de récupération du profil :", err);
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, [navigate]);

  const handleLogout = () => {
    removeToken();
    navigate("/login");
  };

  if (loading) {
    return <p className="text-center mt-10 text-gray-600">Chargement du profil...</p>;
  }

  if (!user) {
    return (
      <div className="text-center mt-10">
        <p className="text-red-500">Impossible de charger les informations utilisateur.</p>
        <button
          onClick={handleLogout}
          className="mt-4 bg-blue-600 text-white font-semibold py-2 px-4 rounded-lg hover:bg-blue-700"
        >
          Retour à la page de connexion
        </button>
      </div>
    );
  }

  return (
    <div className="flex items-center justify-center min-h-screen bg-gray-100">
      <div className="bg-white shadow-md rounded-lg p-8 w-full max-w-md text-gray-800">
        <h2 className="text-2xl font-bold text-center mb-6">
          Tableau de bord
        </h2>
        <div className="space-y-3">
          <p><strong>Nom :</strong> {user.nom}</p>
          <p><strong>Email :</strong> {user.email}</p>
        </div>

        <button
          onClick={handleLogout}
          className="mt-8 w-full bg-red-600 text-white font-semibold py-2 px-4 rounded-lg hover:bg-red-700 transition duration-200"
        >
          Déconnexion
        </button>
      </div>
    </div>
  );
}