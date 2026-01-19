// src/components/Profile.jsx
import { useEffect, useState } from "react";
import authService from "../services/authService";

export default function Dashboard() {
  const [user, setUser] = useState(null);

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const data = await authService.getProfile();
        setUser(data);
      } catch (err) {
        console.error("Erreur de récupération du profil : " + (err.response?.data?.message || err.message));
        window.location.href = "/login";
      }
    };
    fetchProfile();
  }, []);

  if (!user) return <p className="text-center mt-10">Chargement...</p>;

  return (
    <div className="flex items-center justify-center min-h-screen bg-gray-100">
      <div className="bg-white shadow-md rounded-lg p-8 w-full max-w-md">
        <h2 className="text-2xl font-bold text-center text-gray-800 mb-6">
          Profil utilisateur
        </h2>
        <p className="mb-2"><strong>Nom :</strong> {user.nom}</p>
        <p className="mb-2"><strong>Email :</strong> {user.email}</p>

        <button
          onClick={() => {
            localStorage.removeItem("token");
            window.location.href = "/login";
          }}
          className="mt-6 w-full bg-red-600 text-white font-semibold py-2 px-4 rounded-lg hover:bg-red-700 transition duration-200"
        >
          Déconnexion
        </button>
      </div>
    </div>
  );
}
