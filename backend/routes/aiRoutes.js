const express = require('express');
const router = express.Router();
const { generateArticle, summarizeArticle } = require('../controllers/aiController');

const middlewareImport = require('../middlewares/authMiddleware');
const authMiddleware = typeof middlewareImport === 'function' 
  ? middlewareImport 
  : (middlewareImport.protect || middlewareImport.authMiddleware || middlewareImport.verifyToken);

router.post('/generate', authMiddleware, generateArticle);
router.post('/summarize', summarizeArticle);

module.exports = router;