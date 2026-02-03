import { registerUser, loginUser, refreshUserToken, logoutUser } from '../services/auth.service.js';
import prisma from '../db/prismaClient.js';
import bcrypt from 'bcrypt';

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
    console.log('[LOGIN DEBUG] Received body:', JSON.stringify(req.body));
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        error: 'Email et mot de passe sont requis.',
        received: { email: !!email, password: !!password }
      });
    }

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

/**
 * Changer le mot de passe pour l'utilisateur connecté
 * PATCH /auth/password
 * Body: { old_password, new_password, new_password_confirm }
 */
export const changePassword = async (req, res) => {
  try {
    const { old_password, new_password, new_password_confirm } = req.body;
    const user_id = req.user.id;

    // Validation
    if (!old_password || !new_password || !new_password_confirm) {
      return res.status(400).json({
        error: "Missing required fields: old_password, new_password, new_password_confirm"
      });
    }

    if (new_password !== new_password_confirm) {
      return res.status(400).json({
        error: "New passwords do not match"
      });
    }

    if (new_password.length < 6) {
      return res.status(400).json({
        error: "New password must be at least 6 characters"
      });
    }

    // Récupérer l'utilisateur
    const user = await prisma.user.findUnique({
      where: { id: user_id }
    });

    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }

    // Vérifier l'ancien mot de passe
    const isPasswordValid = await bcrypt.compare(old_password, user.password_hash);
    if (!isPasswordValid) {
      return res.status(401).json({ error: "Invalid current password" });
    }

    // Hasher le nouveau mot de passe
    const hashedPassword = await bcrypt.hash(new_password, 10);

    // Mettre à jour le mot de passe
    await prisma.user.update({
      where: { id: user_id },
      data: { password_hash: hashedPassword }
    });

    res.json({ data: { message: "Password changed successfully" } });
  } catch (error) {
    console.error("Error changing password:", error);
    res.status(500).json({ error: "Failed to change password" });
  }
};