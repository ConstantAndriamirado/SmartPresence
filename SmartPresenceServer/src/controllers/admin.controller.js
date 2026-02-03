import prisma from "../db/prismaClient.js";
import bcrypt from "bcrypt";

class AdminController {
  // ==================== UTILISATEURS ====================

  /**
   * Créer un utilisateur étudiant
   * POST /admin/users/students
   */
  async createStudent(req, res) {
    try {
      const { email, password, full_name, student_number, gender, group_id } = req.body;

      // Validation
      if (!email || !password || !full_name || !student_number || !gender || !group_id) {
        return res.status(400).json({
          error: "Missing required fields: email, password, full_name, student_number, gender, group_id"
        });
      }

      // Vérifier que le groupe existe
      const group = await prisma.group.findUnique({ where: { id: group_id } });
      if (!group) {
        return res.status(404).json({ error: "Group not found" });
      }

      // Vérifier que l'email n'existe pas
      const existingUser = await prisma.user.findUnique({ where: { email } });
      if (existingUser) {
        return res.status(400).json({ error: "Email already exists" });
      }

      // Hasher le mot de passe
      const hashedPassword = await bcrypt.hash(password, 10);

      // Créer l'utilisateur
      const user = await prisma.user.create({
        data: {
          email,
          password_hash: hashedPassword,
          full_name,
          student_number,
          gender,
          role: "student",
          group_id
        },
        include: { group: true }
      });

      res.status(201).json({
        data: {
          id: user.id,
          email: user.email,
          full_name: user.full_name,
          student_number: user.student_number,
          gender: user.gender,
          role: user.role,
          group: user.group,
          created_at: user.created_at
        }
      });
    } catch (error) {
      console.error("Error creating student:", error);
      res.status(500).json({ error: "Failed to create student" });
    }
  }

  /**
   * Créer un utilisateur professeur
   * POST /admin/users/teachers
   */
  async createTeacher(req, res) {
    try {
      const { email, password, full_name, department_id } = req.body;

      // Validation
      if (!email || !password || !full_name || !department_id) {
        return res.status(400).json({
          error: "Missing required fields: email, password, full_name, department_id"
        });
      }

      // Vérifier que le département existe
      const department = await prisma.department.findUnique({ where: { id: department_id } });
      if (!department) {
        return res.status(404).json({ error: "Department not found" });
      }

      // Vérifier que l'email n'existe pas
      const existingUser = await prisma.user.findUnique({ where: { email } });
      if (existingUser) {
        return res.status(400).json({ error: "Email already exists" });
      }

      // Hasher le mot de passe
      const hashedPassword = await bcrypt.hash(password, 10);

      // Créer l'utilisateur
      const user = await prisma.user.create({
        data: {
          email,
          password_hash: hashedPassword,
          full_name,
          role: "teacher",
          department_id
        },
        include: { department: true }
      });

      res.status(201).json({
        data: {
          id: user.id,
          email: user.email,
          full_name: user.full_name,
          role: user.role,
          department: user.department,
          created_at: user.created_at
        }
      });
    } catch (error) {
      console.error("Error creating teacher:", error);
      res.status(500).json({ error: "Failed to create teacher" });
    }
  }

  /**
   * Créer un utilisateur administrateur
   * POST /admin/users/admins
   */
  async createAdmin(req, res) {
    try {
      const { email, password, full_name } = req.body;

      // Validation
      if (!email || !password || !full_name) {
        return res.status(400).json({
          error: "Missing required fields: email, password, full_name"
        });
      }

      // Vérifier que l'email n'existe pas
      const existingUser = await prisma.user.findUnique({ where: { email } });
      if (existingUser) {
        return res.status(400).json({ error: "Email already exists" });
      }

      // Hasher le mot de passe
      const hashedPassword = await bcrypt.hash(password, 10);

      // Créer l'utilisateur
      const user = await prisma.user.create({
        data: {
          email,
          password_hash: hashedPassword,
          full_name,
          role: "admin"
        }
      });

      res.status(201).json({
        data: {
          id: user.id,
          email: user.email,
          full_name: user.full_name,
          role: user.role,
          created_at: user.created_at
        }
      });
    } catch (error) {
      console.error("Error creating admin:", error);
      res.status(500).json({ error: "Failed to create admin" });
    }
  }

  /**
   * Lister tous les utilisateurs avec filtrage par type
   * GET /admin/users?type=student|teacher|admin
   */
  async listUsers(req, res) {
    try {
      const { type } = req.query;
      let users;

      if (type && ["student", "teacher", "admin"].includes(type)) {
        users = await prisma.user.findMany({
          where: { role: type },
          include: {
            group: type === "student",
            department: type === "teacher"
          },
          select: {
            id: true,
            email: true,
            full_name: true,
            role: true,
            student_number: type === "student" ? true : false,
            gender: type === "student" ? true : false,
            group: type === "student" ? true : false,
            department: type === "teacher" ? true : false,
            created_at: true
          }
        });
      } else {
        users = await prisma.user.findMany({
          include: {
            group: true,
            department: true
          },
          select: {
            id: true,
            email: true,
            full_name: true,
            role: true,
            student_number: true,
            gender: true,
            group: true,
            department: true,
            created_at: true
          }
        });
      }

      res.json({ data: users, count: users.length });
    } catch (error) {
      console.error("Error listing users:", error);
      res.status(500).json({ error: "Failed to list users" });
    }
  }

  /**
   * Récupérer un utilisateur par ID
   * GET /admin/users/:id
   */
  async getUserById(req, res) {
    try {
      const { id } = req.params;
      const userId = parseInt(id, 10);

      const user = await prisma.user.findUnique({
        where: { id: userId },
        include: {
          group: true,
          department: true
        }
      });

      if (!user) {
        return res.status(404).json({ error: "User not found" });
      }

      res.json({ data: user });
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ error: "Failed to fetch user" });
    }
  }

  /**
   * Mettre à jour un utilisateur
   * PUT /admin/users/:id
   */
  async updateUser(req, res) {
    try {
      const { id } = req.params;
      const userId = parseInt(id, 10);
      const { email, full_name, student_number, gender, group_id, department_id } = req.body;

      // Vérifier que l'utilisateur existe
      const user = await prisma.user.findUnique({ where: { id: userId } });
      if (!user) {
        return res.status(404).json({ error: "User not found" });
      }

      // Validation selon le type
      const updateData = {
        full_name: full_name || user.full_name,
        email: email || user.email
      };

      // Pour les étudiants
      if (user.role === "student") {
        if (student_number) updateData.student_number = student_number;
        if (gender) updateData.gender = gender;
        if (group_id) {
          // Vérifier que le groupe existe
          const group = await prisma.group.findUnique({ where: { id: group_id } });
          if (!group) {
            return res.status(404).json({ error: "Group not found" });
          }
          updateData.group_id = group_id;
        }
      }

      // Pour les professeurs
      if (user.role === "teacher") {
        if (department_id) {
          // Vérifier que le département existe
          const dept = await prisma.department.findUnique({ where: { id: department_id } });
          if (!dept) {
            return res.status(404).json({ error: "Department not found" });
          }
          updateData.department_id = department_id;
        }
      }

      // Mettre à jour l'utilisateur
      const updated = await prisma.user.update({
        where: { id: userId },
        data: updateData,
        include: {
          group: user.role === "student",
          department: user.role === "teacher"
        }
      });

      res.json({ data: updated });
    } catch (error) {
      console.error("Error updating user:", error);
      res.status(500).json({ error: "Failed to update user" });
    }
  }

  /**
   * Supprimer un utilisateur
   * DELETE /admin/users/:id
   */
  async deleteUser(req, res) {
    try {
      const { id } = req.params;
      const userId = parseInt(id, 10);

      // Vérifier que l'utilisateur existe
      const user = await prisma.user.findUnique({ where: { id: userId } });
      if (!user) {
        return res.status(404).json({ error: "User not found" });
      }

      // Supprimer l'utilisateur
      await prisma.user.delete({ where: { id: userId } });

      res.json({ data: { message: "User deleted successfully" } });
    } catch (error) {
      console.error("Error deleting user:", error);
      res.status(500).json({ error: "Failed to delete user" });
    }
  }

  // ==================== GROUPES ====================

  /**
   * Créer un groupe
   * POST /admin/groups
   */
  async createGroup(req, res) {
    try {
      const { name, description, department_id } = req.body;

      if (!name) {
        return res.status(400).json({ error: "Name is required" });
      }

      // Vérifier que le nom est unique
      const existing = await prisma.group.findUnique({ where: { name } });
      if (existing) {
        return res.status(400).json({ error: "Group name already exists" });
      }

      // Vérifier que le département existe si fourni
      if (department_id) {
        const dept = await prisma.department.findUnique({ where: { id: department_id } });
        if (!dept) {
          return res.status(404).json({ error: "Department not found" });
        }
      }

      const group = await prisma.group.create({
        data: {
          name,
          description,
          department_id
        },
        include: { department: true }
      });

      res.status(201).json({ data: group });
    } catch (error) {
      console.error("Error creating group:", error);
      res.status(500).json({ error: "Failed to create group" });
    }
  }

  /**
   * Lister tous les groupes
   * GET /admin/groups
   */
  async listGroups(req, res) {
    try {
      const groups = await prisma.group.findMany({
        include: {
          department: true,
          students: {
            select: {
              id: true,
              email: true,
              full_name: true,
              student_number: true
            }
          },
          sessions: {
            select: {
              id: true,
              title: true,
              start_time: true,
              end_time: true
            }
          }
        }
      });

      res.json({ data: groups, count: groups.length });
    } catch (error) {
      console.error("Error listing groups:", error);
      res.status(500).json({ error: "Failed to list groups" });
    }
  }

  /**
   * Mettre à jour un groupe
   * PUT /admin/groups/:id
   */
  async updateGroup(req, res) {
    try {
      const { id } = req.params;
      const groupId = parseInt(id, 10);
      const { name, description, department_id } = req.body;

      const group = await prisma.group.findUnique({ where: { id: groupId } });
      if (!group) {
        return res.status(404).json({ error: "Group not found" });
      }

      // Vérifier que le nouveau nom est unique (si changé)
      if (name && name !== group.name) {
        const existing = await prisma.group.findUnique({ where: { name } });
        if (existing) {
          return res.status(400).json({ error: "Group name already exists" });
        }
      }

      const updated = await prisma.group.update({
        where: { id: groupId },
        data: {
          name: name || group.name,
          description,
          department_id
        },
        include: { department: true }
      });

      res.json({ data: updated });
    } catch (error) {
      console.error("Error updating group:", error);
      res.status(500).json({ error: "Failed to update group" });
    }
  }

  /**
   * Supprimer un groupe
   * DELETE /admin/groups/:id
   */
  async deleteGroup(req, res) {
    try {
      const { id } = req.params;
      const groupId = parseInt(id, 10);

      const group = await prisma.group.findUnique({ where: { id: groupId } });
      if (!group) {
        return res.status(404).json({ error: "Group not found" });
      }

      // Vérifier qu'aucun étudiant n'est assigné au groupe
      const students = await prisma.user.findMany({
        where: { group_id: groupId }
      });

      if (students.length > 0) {
        return res.status(400).json({
          error: `Cannot delete group: ${students.length} student(s) still assigned`
        });
      }

      await prisma.group.delete({ where: { id: groupId } });

      res.json({ data: { message: "Group deleted successfully" } });
    } catch (error) {
      console.error("Error deleting group:", error);
      res.status(500).json({ error: "Failed to delete group" });
    }
  }
}

export default new AdminController();
