import axios from 'axios';
import { store } from '../redux/store';
import { logout } from '../redux/authSlice';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:3000/api',
});
// Intercepteur de REQUÊTE : ajoute le jeton Bearer avant l'envoi au serveur
api.interceptors.request.use((config) => {
  const token = store.getState().auth.token || localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

//  Intercepteur de RÉPONSE (surveille les erreurs renvoyées par Express)
api.interceptors.response.use(
  // Si la réponse réussit (code 200, 201...), on la laisse passer normalement
  (response) => response,

  // Si le serveur renvoie une erreur (401, 404, 500...)
  (error) => {
    if (error.response?.status === 401) {
      // Vide le Store Redux et supprime token/user du localStorage
      store.dispatch(logout());

      // Redirige vers la page de connexion 
      if (window.location.pathname !== '/login') {
        window.location.href = '/login';
      }
    }
    // Propage l'erreur au bloc catch() du composant appelant
    return Promise.reject(error);
  }
);




export default api;