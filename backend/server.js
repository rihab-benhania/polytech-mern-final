const dotenv = require('dotenv');
dotenv.config(); // Chargement des variables d'environnement (.env) en tout premier !

const express = require('express');
const cors = require('cors'); // Importation de CORS

const connectDB = require('./config/db');
const articleRoutes = require('./routes/articleRoutes');
const userRoutes = require('./routes/userRoutes');
const aiRoutes = require('./routes/aiRoutes');

const app = express();
const PORT = process.env.PORT || 3000;

// Configuration CORS : autoriser React 
app.use(cors({
  origin: [
    'http://localhost:5173',
    'http://127.0.0.1:5173'
  ]
}));

// Middleware pour parser le corps des requêtes JSON
app.use(express.json());

app.use('/api/articles', articleRoutes);
app.use('/api/users', userRoutes);
app.use('/api/ai', aiRoutes);

(async () => {
  try {
    await connectDB(process.env.MONGODB_URI);

    app.listen(PORT, () => {
      console.log(`Serveur MERN en écoute sur http://localhost:${PORT}`);
    });
  } catch (err) {
    console.error('Erreur critique de démarrage du serveur :', err.message);
    process.exit(1);
  }
})();