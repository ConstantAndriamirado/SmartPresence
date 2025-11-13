import { registerUser, loginUser } from '../services/auth.service.js';

export const register = async (req, res) => {
  try {
    // Attendre ces champs depuis le corps de la requête
    const { full_name, email, password, role, photo_url } = req.body;

    // Validation minimale des champs requis
    if (!full_name || !email || !password || !role) {
      return res.status(400).json({
        error: 'Champs requis manquants. `full_name`, `email`, `password` et `role` sont nécessaires.',
      });
    }

    const user = await registerUser({ full_name, email, password, role, photo_url });
    res.status(201).json({ message: 'Utilisateur créé avec succès', user });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

export const login = async (req, res) => {
  try {
    const { email, password } = req.body;
    const result = await loginUser({ email, password });
    res.status(200).json(result);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};
