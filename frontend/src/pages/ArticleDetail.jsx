import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useSelector } from 'react-redux'; // 1. Import de useSelector
import api from '../services/api';

export default function ArticleDetail() {
  // Récupère l'ID dynamique depuis l'URL (/articles/:id)
  const { id } = useParams();

  // Hook de navigation pour rediriger par code après suppression
  const navigate = useNavigate();

  // 2. Lecture de l'utilisateur connecté depuis le Store Redux
  const user = useSelector((state) => state.auth.user);

  const [article, setArticle] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [deleting, setDeleting] = useState(false);

  // États pour la Synthèse Express Gemini (TP 9 - 2B)
  const [synthese, setSynthese] = useState(null);
  const [loadingAI, setLoadingAI] = useState(false);

  useEffect(() => {
    async function fetchArticle() {
      try {
        setLoading(true);
        setError(null);
        // GET /api/articles/:id sur backend DS1
        const res = await api.get(`/articles/${id}`);
        setArticle(res.data);
      } catch (err) {
        console.error(err);
        setError(
          err.response?.data?.message || 'Impossible de récupérer cet article.'
        );
      } finally {
        setLoading(false);
      }
    }

    fetchArticle();
  }, [id]);

  // Appel à POST /api/ai/summarize
  const handleResumer = async () => {
    try {
      setLoadingAI(true);
      setError(null);
      const res = await api.post('/ai/summarize', {
        title: article.title,
        content: article.content,
      });
      setSynthese(res.data); // { points: [string, string, string], tempsLecture: number }
    } catch (err) {
      console.error(err);
      setError(
        err.response?.data?.message ||
          "Erreur lors de la génération de la synthèse IA."
      );
    } finally {
      setLoadingAI(false);
    }
  };

  // Fonction déclenchée au clic sur "Supprimer"
  const handleDelete = async () => {
    try {
      setDeleting(true);
      setError(null);

      // Envoie DELETE /api/articles/:id (avec header Authorization: Bearer <token> via api.js)
      await api.delete(`/articles/${id}`);

      // Redirection SPA immédiate vers le catalogue mis à jour
      navigate('/articles');
    } catch (err) {
      console.error(err);
      setError(
        err.response?.data?.message ||
          'Suppression refusée (vérifiez votre connexion JWT ou vos droits).'
      );
    } finally {
      setDeleting(false);
    }
  };

  if (loading) return <p>Chargement...</p>;
  if (error && !article) return <p style={{ color: 'red' }}>{error}</p>;
  if (!article) return <p>Article introuvable.</p>;

  return (
    <article className="card">
      <h1>{article.title}</h1>
      <p style={{ color: '#64748b', fontSize: '0.9rem', marginBottom: '12px' }}>
        Auteur : <strong>{article.author?.name || 'Inconnu'}</strong>
      </p>

      {/* --- PANNEAU VERT SYNTHÈSE EXPRESS (TP 9 - 2B) --- */}
      <div
        style={{
          backgroundColor: '#f0fdf4',
          border: '1px solid #86efac',
          borderRadius: '8px',
          padding: '14px',
          marginBottom: '16px',
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px' }}>
          <span style={{ fontWeight: 700, color: '#166534' }}>
            Synthèse Express IA (Gemini)
            {synthese?.tempsLecture && (
              <span style={{ marginLeft: '10px', fontSize: '0.85rem', fontWeight: 500, backgroundColor: '#dcfce7', padding: '2px 8px', borderRadius: '12px' }}>
                ⏱ Temps de lecture : ~{synthese.tempsLecture} min
              </span>
            )}
          </span>

          <button
            type="button"
            onClick={handleResumer}
            disabled={loadingAI}
            style={{
              padding: '7px 14px',
              borderRadius: '6px',
              border: 'none',
              backgroundColor: loadingAI ? '#4ade80' : '#16a34a',
              color: 'white',
              fontWeight: 600,
              cursor: loadingAI ? 'not-allowed' : 'pointer',
            }}
          >
            {loadingAI ? 'Analyse en cours...' : 'Résumer en 3 points clés'}
          </button>
        </div>

        {synthese && Array.isArray(synthese.points) && (
          <ul style={{ marginTop: '12px', paddingLeft: '20px', color: '#14532d', lineHeight: '1.6' }}>
            {synthese.points.map((pt, i) => (
              <li key={i}>{pt}</li>
            ))}
          </ul>
        )}
      </div>

      <p style={{ lineHeight: '1.6' }}>{article.content}</p>

      {error && <p style={{ color: 'red', marginTop: '10px' }}>{error}</p>}

      <div style={{ display: 'flex', gap: '12px', marginTop: '16px', alignItems: 'center' }}>
        {/* 3. Affichage conditionnel du bouton Supprimer uniquement si connecté */}
        {user && (
          <button
            type="button"
            onClick={handleDelete}
            disabled={deleting}
            style={{
              padding: '8px 14px',
              borderRadius: '8px',
              border: 'none',
              backgroundColor: '#dc2626',
              color: 'white',
              cursor: 'pointer',
              fontWeight: 600,
            }}
          >
            {deleting ? 'Suppression...' : 'Supprimer'}
          </button>
        )}

        <Link to="/articles">← Retour à la liste</Link>
      </div>
    </article>
  );
}