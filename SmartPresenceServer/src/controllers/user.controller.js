import { userService } from '../services/user.service.js';

export const userController = {
  // 🔹 Récupérer son propre profil
  async getProfile(req, res) {
    try {
      const user = await userService.getUserById(req.user.id);
      res.json({data: user});
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: "Erreur lors de la récupération du profil." });
    }
  },

  // 🔹 Mettre à jour son propre profil
  async updateProfile(req, res) {
    try {
      const updated = await userService.updateUser(req.user.id, req.body);
      res.json({data: updated});
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: "Erreur lors de la mise à jour du profil." });
    }
  },

  // 🔹 ADMIN – Récupérer tous les utilisateurs avec pagination et filtrage
  async getAllUsers(req, res) {
    try {
      const limit = parseInt(req.query.limit) || 50;
      const offset = parseInt(req.query.offset) || 0;
      const role = req.query.role; // Optional role filter
      
      // Get all users first
      let users = await userService.getAllUsers();
      
      // Filter by role if provided
      if (role) {
        users = users.filter(u => u.role === role);
      }
      
      // Apply pagination
      const paginatedUsers = users.slice(offset, offset + limit);
      
      res.json({
        data: paginatedUsers,
        total: users.length,
        limit,
        offset
      });
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: "Erreur lors de la récupération des utilisateurs." });
    }
  },

  // 🔹 ADMIN – Récupérer un utilisateur par ID
  async getUserById(req, res) {
    try {
      const user = await userService.getUserById(req.params.id);
      if (!user) return res.status(404).json({ error: "Utilisateur introuvable." });
      res.json({data: user});
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: "Erreur serveur." });
    }
  },

  // 🔹 ADMIN – Créer un utilisateur
  async createUser(req, res) {
    try {
      const user = await userService.createUser(req.body);
      res.status(201).json({data: user});
    } catch (err) {
      console.error(err);
      if (err.code === 'P2002') {
        return res.status(409).json({ error: "Cet email existe déjà." });
      }
      res.status(500).json({ error: "Erreur lors de la création de l'utilisateur." });
    }
  },

  // 🔹 ADMIN – Mettre à jour un utilisateur
  async updateUser(req, res) {
    try {
      const updated = await userService.updateUser(req.params.id, req.body);
      res.json({data: updated});
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: "Erreur lors de la mise à jour de l'utilisateur." });
    }
  },

  // 🔹 ADMIN – Supprimer un utilisateur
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
