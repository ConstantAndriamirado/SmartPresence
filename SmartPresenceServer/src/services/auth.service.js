import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import prisma from '../db/prismaClient.js';

/**
 * Inscription d'un utilisateur
 * @param {Object} param0
 * @param {string} param0.full_name
 * @param {string} param0.email
 * @param {string} param0.password
 * @param {string} param0.role 
 * @param {string} [param0.photo_url] 
 */
export const registerUser = async ({ full_name, email, password, role, photo_url }) => {

  const existingUser = await prisma.user.findUnique({
    where: { email },
  });

  if (existingUser) {
    throw new Error('Utilisateur déjà existant');
  }

  const hashedPassword = await bcrypt.hash(password, 10);

  const newUser = await prisma.user.create({
    data: {
      full_name,                    // ← OBLIGATOIRE
      email,
      password_hash: hashedPassword,
      role,                         // ← Prisma vérifiera l'enum
      photo_url: photo_url ?? null,
    },
  });

  return {
    id: newUser.id,
    full_name: newUser.full_name,
    email: newUser.email,
    role: newUser.role,
    photo_url: newUser.photo_url,
    created_at: newUser.created_at,
    updated_at: newUser.updated_at,
  };
};

/**
 * Connexion d'un utilisateur
 * @param {Object} param0
 * @param {string} param0.email
 * @param {string} param0.password
 */
export const loginUser = async ({ email, password }) => {

  const user = await prisma.user.findUnique({
    where: { email },
  });

  if (!user) {
    throw new Error('Utilisateur non trouvé');
  }

  const isPasswordValid = await bcrypt.compare(password, user.password_hash);
  if (!isPasswordValid) {
    throw new Error('Mot de passe incorrect');
  }

  const token = jwt.sign(
    { id: user.id, email: user.email, role: user.role },
    process.env.JWT_SECRET || 'secretkey',
    { expiresIn: '1h' }
  );

  return {
    token,
    user: {
      id: user.id,
      full_name: user.full_name,
      email: user.email,
      role: user.role,
      photo_url: user.photo_url,
      created_at: user.created_at,
      updated_at: user.updated_at,
    },
  };
};