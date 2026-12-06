import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';

export default function ArticleCreate() {
  const [titre, setTitre] = useState('');
  const [categorie, setCategorie] = useState('Architecture');
  const [contenu, setContenu] = useState('');
  const [erreur, setErreur] = useState('');

  // États pour l'assistant IA Gemini (TP 9)
  const [topic, setTopic] = useState('');
  const [generatingAI, setGeneratingAI] = useState(false);

  const navigate = useNavigate();

  // Appel sécurisé à POST /api/ai/generate (le token JWT est ajouté automatiquement par api.js)
  const handleGenerateDraft = async () => {
    setErreur('');

    if (!topic.trim()) {
      setErreur('Veuillez saisir un sujet ou des mots-clés pour guider Gemini.');
      return;
    }

    try {
      setGeneratingAI(true);
      const res = await api.post('/ai/generate', {
        topic,
        category: categorie,
      });

      // Remplissage automatique de vos champs existants avec la réponse JSON de Gemini
      if (res.data.title) setTitre(res.data.title);
      if (res.data.content) setContenu(res.data.content);
    } catch (err) {
      console.error(err);
      setErreur(
        err.response?.data?.message ||
          "Erreur lors de la génération du brouillon avec Gemini."
      );
    } finally {
      setGeneratingAI(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault(); // Empêche le rechargement HTML du formulaire
    setErreur('');

    if (!titre.trim() || !contenu.trim()) {
      setErreur('Veuillez remplir le titre et le contenu.');
      return;
    }

    try {
      // DS1 attend { title, content } (et l'auteur est extrait du token JWT)
      // On envoie aussi categorie au cas où ton modèle ou contrôleur l'utilise
      await api.post('/articles', {
        title: titre,
        content: contenu,
        titre,
        categorie,
        contenu,
      });

      // Redirige instantanément vers la liste (qui rechargera les articles via GET)
      navigate('/articles');
    } catch (err) {
      console.error(err);
      if (err.response?.status === 401) {
        setErreur(
          "Non autorisé (401) : connectez-vous d'abord sur /api/users/login pour enregistrer le token JWT."
        );
      } else {
        setErreur(
          err.response?.data?.message ||
            "Erreur lors de l'enregistrement de l'article sur le serveur."
        );
      }
    }
  };

  return (
    <div
      style={{
        maxWidth: '580px',
        margin: '0 auto',
        background: 'white',
        padding: '26px',
        borderRadius: '12px',
        border: '1px solid #e2e8f0',
      }}
    >
      <h2 style={{ fontSize: '1.5rem', fontWeight: 'bold', marginBottom: '16px' }}>
        Publier un Nouvel Article
      </h2>
      {erreur && (
        <p
          style={{
            background: '#fef2f2',
            color: '#b91c1c',
            padding: '10px',
            borderRadius: '6px',
            marginBottom: '12px',
          }}
        >
          {erreur}
        </p>
      )}

      {/* --- BLOC ASSISTANT GEMINI (TP 9) --- */}
      <div
        style={{
          background: '#eff6ff',
          border: '1px solid #bfdbfe',
          padding: '14px',
          borderRadius: '8px',
          marginBottom: '18px',
        }}
      >
        <label
          style={{
            display: 'block',
            fontWeight: 'bold',
            fontSize: '0.9rem',
            color: '#1e3a8a',
            marginBottom: '6px',
          }}
        >
          Assistant Rédactionnel Google Gemini
        </label>
        <div style={{ display: 'flex', gap: '8px' }}>
          <input
            type="text"
            placeholder="Ex: Sécurisation d'une API Express avec JWT..."
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            style={{
              flex: 1,
              padding: '9px',
              borderRadius: '6px',
              border: '1px solid #93c5fd',
            }}
          />
          <button
            type="button"
            onClick={handleGenerateDraft}
            disabled={generatingAI}
            style={{
              padding: '9px 14px',
              borderRadius: '6px',
              border: 'none',
              background: generatingAI ? '#60a5fa' : '#2563eb',
              color: 'white',
              fontWeight: 'bold',
              cursor: generatingAI ? 'not-allowed' : 'pointer',
            }}
          >
            {generatingAI ? 'Rédaction...' : 'Générer IA'}
          </button>
        </div>
      </div>

      <form
        onSubmit={handleSubmit}
        style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}
      >
        <div>
          <label
            style={{
              display: 'block',
              fontWeight: 'bold',
              fontSize: '0.85rem',
              marginBottom: '4px',
            }}
          >
            Titre
          </label>
          <input
            type="text"
            value={titre}
            onChange={(e) => setTitre(e.target.value)}
            style={{
              width: '100%',
              padding: '10px',
              borderRadius: '6px',
              border: '1px solid #cbd5e1',
            }}
          />
        </div>
        <div>
          <label
            style={{
              display: 'block',
              fontWeight: 'bold',
              fontSize: '0.85rem',
              marginBottom: '4px',
            }}
          >
            Categorie
          </label>
          <select
            value={categorie}
            onChange={(e) => setCategorie(e.target.value)}
            style={{
              width: '100%',
              padding: '10px',
              borderRadius: '6px',
              border: '1px solid #cbd5e1',
            }}
          >
            <option value="Architecture">Architecture</option>
            <option value="Front-End">Front-End</option>
            <option value="Back-End">Back-End</option>
            <option value="Cybersecurite">Cybersecurite</option>
          </select>
        </div>
        <div>
          <label
            style={{
              display: 'block',
              fontWeight: 'bold',
              fontSize: '0.85rem',
              marginBottom: '4px',
            }}
          >
            Contenu
          </label>
          <textarea
            rows="6"
            value={contenu}
            onChange={(e) => setContenu(e.target.value)}
            style={{
              width: '100%',
              padding: '10px',
              borderRadius: '6px',
              border: '1px solid #cbd5e1',
            }}
          />
        </div>
        <button type="submit" className="btn-primary">
          Enregistrer 
        </button>
      </form>
    </div>
  );
}