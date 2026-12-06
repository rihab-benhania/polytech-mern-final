import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { logout } from '../redux/authSlice';

export default function Navbar() {
  const user = useSelector((state) => state.auth.user);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const handleLogout = () => {
    dispatch(logout());
    navigate('/login');
  };

  return (
    <header style={{ backgroundColor: '#1e3a8a', color: 'white', padding: '14px 20px' }}>
      <div
        className="container"
        style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}
      >
        <h1 style={{ fontSize: '1.2rem' }}>Polytech Portal -- MERN S8</h1>
        <nav style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
          {/* L'attribut "end" sur "/" evite qu'Accueil reste actif sur "/articles" */}
          <NavLink
            to="/"
            end
            className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}
          >
            Accueil
          </NavLink>
          <NavLink
            to="/articles"
            className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}
          >
            Articles (API)
          </NavLink>

          {user ? (
            <>
              <NavLink
                to="/nouveau"
                className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}
              >
                + Publier
              </NavLink>
              <span style={{ fontSize: '0.9rem', margin: '0 6px', color: '#dbeafe' }}>
                {user.name || user.username}
              </span>
              <button
                onClick={handleLogout}
                style={{
                  backgroundColor: '#dc2626',
                  color: 'white',
                  border: 'none',
                  padding: '6px 12px',
                  borderRadius: '4px',
                  cursor: 'pointer',
                  fontWeight: '500',
                }}
              >
                Déconnexion
              </button>
            </>
          ) : (
            <NavLink
              to="/login"
              className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}
            >
              Connexion
            </NavLink>
          )}
        </nav>
      </div>
    </header>
  );
}