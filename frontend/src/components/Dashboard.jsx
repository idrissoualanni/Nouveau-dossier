import React, { useEffect } from 'react';
import useAuth from '../hooks/useAuth';
import { useNavigate } from 'react-router-dom';

const Dashboard = () => {
  const { user, logout, setUser, setIsAuthenticated } = useAuth();
  const navigate = useNavigate();
  useEffect(() => {
    const fetchUser = async () => {
      try {
        if (!user) {
          const token = localStorage.getItem('token');
          if(token) {
            console.log("User data not in context, you may need to re-login to fetch it.");
          } else {
            logout();
          }
        }
      } catch (error) {
        console.error("Could not fetch user", error);
        logout();
      }
    };

    fetchUser();
  }, [user, logout, setUser, setIsAuthenticated]);


  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  if (!user) {
    return (
      <div>
        <p>Loading user data...</p>
        <p>If you see this for a long time, please <button onClick={handleLogout}>login again</button>.</p>
      </div>
      );
  }

  return (
    <div>
      <h2>Dashboard</h2>
      <p>Welcome, {user.nom}!</p>
      <p>Email: {user.email}</p>
      <button onClick={handleLogout}>Logout</button>
    </div>
  );
};

export default Dashboard;
