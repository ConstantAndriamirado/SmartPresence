import express from 'express';

const app = express();

// Middleware pour parser le JSON
app.use(express.json());

// Route test
app.get('/', (req, res) => {
  res.send("Bienvenue sur l'API de gestion de présence !");
});

export default app;
