import { registerUser, loginUser, refreshUserToken, logoutUser } from '../services/auth.service.js';

export const register = async (req, res) => {
  try {
    const { full_name, email, password, role, photo_url } = req.body;

    if (!full_name || !email || !password || !role) {
      return res.status(400).json({
        error: 'Champs requis manquants. `full_name`, `email`, `password` et `role` sont nécessaires.',
      });
    }

    const user = await registerUser({ full_name, email, password, role, photo_url });

    res.status(201).json({
      message: 'Utilisateur créé avec succès',
      user,
    });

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

export const refreshToken = async (req, res) => {
  try {
    const { refresh_token } = req.body;

    if (!refresh_token) {
      return res.status(400).json({ error: "Refresh token manquant." });
    }

    const result = await refreshUserToken(refresh_token);

    res.status(200).json(result);

  } catch (err) {
    res.status(401).json({ error: err.message });
  }
};

export const logout = async (req, res) => {
  try {
    const { refresh_token } = req.body;

    if (!refresh_token) {
      return res.status(400).json({ error: "Refresh token manquant." });
    }

    await logoutUser(refresh_token);

    res.status(200).json({ message: "Déconnexion réussie." });

  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};