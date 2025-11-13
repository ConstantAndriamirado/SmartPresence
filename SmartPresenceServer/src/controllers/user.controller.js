import { userService } from '../services/user.service.js';

export const userController = {
  // 🔹 Récupérer son propre profil
  async getProfile(req, res) {
    try {
      const user = await userService.getUserById(req.user.id);
      res.json(user);
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: "Erreur lors de la récupération du profil." });
    }
  },

  // 🔹 Mettre à jour son propre profil
  async updateProfile(req, res) {
    try {
      const updated = await userService.updateUser(req.user.id, req.body);
      res.json(updated);
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: "Erreur lors de la mise à jour du profil." });
    }
  },

  // 🔹 ADMIN — Récupérer tous les utilisateurs
  async getAllUsers(req, res) {
    try {
      const users = await userService.getAllUsers();
      res.json(users);
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: "Erreur lors de la récupération des utilisateurs." });
    }
  },

  // 🔹 ADMIN — Récupérer un utilisateur par ID
  async getUserById(req, res) {
    try {
      const user = await userService.getUserById(req.params.id);
      if (!user) return res.status(404).json({ error: "Utilisateur introuvable." });
      res.json(user);
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: "Erreur serveur." });
    }
  },

  // 🔹 ADMIN — Créer un utilisateur
  async createUser(req, res) {
    try {
      const user = await userService.createUser(req.body);
      res.status(201).json(user);
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: "Erreur lors de la création de l'utilisateur." });
    }
  },

  // 🔹 ADMIN — Mettre à jour un utilisateur
  async updateUser(req, res) {
    try {
      const updated = await userService.updateUser(req.params.id, req.body);
      res.json(updated);
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: "Erreur lors de la mise à jour de l'utilisateur." });
    }
  },

  // 🔹 ADMIN — Supprimer un utilisateur
  async deleteUser(req, res) {
    try {
      await userService.deleteUser(req.params.id);
      res.json({ message: "Utilisateur supprimé avec succès." });
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: "Erreur lors de la suppression de l'utilisateur." });
    }
  },
};
