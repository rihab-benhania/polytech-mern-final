import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import api from '../services/api';
import { loginSuccess } from '../redux/authSlice';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [erreur, setErreur] = useState('');

  const dispatch = useDispatch();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErreur('');

    try {
      // 1. Appel vers votre route backend DS1 (/api/users/login)
      const res = await api.post('/users/login', { email, password });

      // 2. Envoi des données au Store Redux (qui sauvegarde aussi dans localStorage)
      dispatch(loginSuccess({
        token: res.data.token,
        user: {
          id: res.data._id,
          name: res.data.name,
          email: res.data.email,
          role: res.data.role
        }
      }));

      // 3. Redirection vers la page protégée
      navigate('/nouveau');
    } catch (err) {
      setErreur(err.response?.data?.message || 'Email ou mot de passe incorrect');
    }
  };

  return (
    <div style={{ maxWidth: '420px', margin: '0 auto', background: 'white', padding: '24px', borderRadius: '12px', border: '1px solid #e2e8f0' }}>
      <h2 style={{ fontSize: '1.5rem', fontWeight: 'bold', marginBottom: '16px' }}>Se connecter</h2>

      {erreur && (
        <p style={{ background: '#fef2f2', color: '#b91c1c', padding: '10px', borderRadius: '6px', marginBottom: '12px' }}>
          {erreur}
        </p>
      )}

      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
        <input
          type="email"
          placeholder="Ton email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
          style={{ padding: '10px', borderRadius: '6px', border: '1px solid #cbd5e1' }}
        />
        <input
          type="password"
          placeholder="Ton mot de passe"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
          style={{ padding: '10px', borderRadius: '6px', border: '1px solid #cbd5e1' }}
        />
        <button type="submit" className="btn-primary">Connexion</button>
        <p style={{ marginTop: '1rem', textAlign: 'center', fontSize: '0.9rem' }}>
                  Pas encore de compte ? <Link to="/register">Créer un compte auteur</Link>
         </p>
      </form>
    </div>
  );
}