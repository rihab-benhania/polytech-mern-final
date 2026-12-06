const { GoogleGenAI } = require('@google/genai');

exports.generateArticle = async (req, res) => {
  try {
    const { topic, category } = req.body;

    if (!topic || !topic.trim()) {
      return res.status(400).json({ message: 'Le sujet (topic) est obligatoire.' });
    }

    // Initialisation à l'exécution (garantit que process.env.GEMINI_API_KEY est déjà chargé)
    const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

    const systemInstruction = `
      Tu es l'assistant éditorial officiel du portail académique Polytech Portal (Cursus Ingénieur MERN Stack).
      Ton rôle est d'aider les étudiants et chercheurs à rédiger des articles techniques rigoureux, clairs et pédagogiques en français.
      Contraintes absolues :
      - Adopte un ton académique, précis et professionnel.
      - Structure le contenu en 3 paragraphes cohérents (Introduction, Développement technique, Conclusion).
      - Retourne UNIQUEMENT un objet JSON valide, sans texte avant ni après, et sans balises markdown.
    `;

    const userPrompt = `
      Rédige un brouillon d'article complet sur le thème suivant : "${topic}".
      Catégorie associée : "${category || 'Général'}".

      Format JSON exigé :
      {
        "title": "Titre académique et percutant de l'article (maximum 80 caractères)",
        "content": "Corps complet de l'article (entre 150 et 250 mots, structuré en paragraphes séparés par des sauts de ligne)"
      }
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-3.5-flash-lite',
      contents: userPrompt,
      config: {
        systemInstruction: systemInstruction,
        temperature: 0.7,
      },
    });

    const cleanedText = response.text.replace(/```json|```/g, '').trim();
    const articleDraft = JSON.parse(cleanedText);

    return res.status(200).json(articleDraft);
  } catch (error) {
    console.error('Erreur Google Gemini API :', error);
    return res.status(500).json({
      message: 'Impossible de générer le brouillon avec Gemini.',
      error: error.message,
    });
  }
};

exports.summarizeArticle = async (req, res) => {
  try {
    // On accepte title/content (format DS1) ou titre/contenu
    const title = req.body.title || req.body.titre;
    const content = req.body.content || req.body.contenu;

    if (!content || !content.trim()) {
      return res.status(400).json({ message: "Le contenu de l'article est requis pour le résumé." });
    }

    const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

    const systemInstruction = `
      Tu es un analyste académique du portail Polytech Portal.
      Résume l'article fourni en exactement 3 points clés concis et estime le temps de lecture en minutes (nombre entier, minimum 1).
      Retourne UNIQUEMENT un objet JSON valide sans balises markdown.
    `;

    const userPrompt = `
      Titre : "${title || 'Sans titre'}"
      Contenu : "${content}"

      Format JSON exigé :
      {
        "points": [
          "Point clé 1",
          "Point clé 2",
          "Point clé 3"
        ],
        "tempsLecture": 2
      }
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-3.5-flash-lite',
      contents: userPrompt,
      config: {
        systemInstruction,
        temperature: 0.4,
      },
    });

    const cleanedText = response.text.replace(/```json|```/g, '').trim();
    const summaryData = JSON.parse(cleanedText);

    return res.status(200).json(summaryData);
  } catch (error) {
    console.error('Erreur Gemini Summarize :', error);
    return res.status(500).json({
      message: "Impossible de générer la synthèse avec Gemini.",
      error: error.message,
    });
  }
};