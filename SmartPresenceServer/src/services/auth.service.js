import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import crypto from 'crypto';
import prisma from '../db/prismaClient.js';

/**
 * Inscription d'un utilisateur
 */
export const registerUser = async ({ full_name, email, password, role, photo_url }) => {
  const existingUser = await prisma.user.findUnique({ where: { email } });
  if (existingUser) throw new Error('Utilisateur déjà existant');

  const hashedPassword = await bcrypt.hash(password, 10);

  const newUser = await prisma.user.create({
    data: {
      full_name,
      email,
      password_hash: hashedPassword,
      role,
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
 * Connexion d'un utilisateur → Access Token + Refresh Token
 */
export const loginUser = async ({ email, password, device }) => {
  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) throw new Error('Utilisateur non trouvé');

  const isPasswordValid = await bcrypt.compare(password, user.password_hash);
  if (!isPasswordValid) throw new Error('Mot de passe incorrect');

  // Access Token
  const accessToken = jwt.sign(
    { id: user.id, email: user.email, role: user.role },
    process.env.JWT_SECRET || 'secretkey',
    { expiresIn: '15m' }
  );

  // Refresh Token
  const refreshToken = crypto.randomBytes(64).toString('hex');
  const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000); // 7 jours

  await prisma.refreshToken.create({
    data: {
      token: refreshToken,
      user_id: user.id,
      device: device || null, 
      expires_at: expiresAt,
    },
  });

  return {
    accessToken,
    refreshToken,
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

/**
 * Refresh Token → Rotation + nouveau Access Token
 */
export const refreshUserToken = async (oldRefreshToken) => {
  const tokenRecord = await prisma.refreshToken.findUnique({
    where: { token: oldRefreshToken },
  });

  if (!tokenRecord) throw new Error('Refresh token invalide');

  if (tokenRecord.expires_at < new Date()) {
    // Token expiré → supprimer
    await prisma.refreshToken.delete({ where: { token: oldRefreshToken } });
    throw new Error('Refresh token expiré');
  }

  // Rotation : supprimer l'ancien refresh token
  await prisma.refreshToken.delete({ where: { token: oldRefreshToken } });

  // Générer un nouveau refresh token
  const newRefreshToken = crypto.randomBytes(64).toString('hex');
  const newExpiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);

  await prisma.refreshToken.create({
    data: {
      token: newRefreshToken,
      user_id: tokenRecord.user_id,
      device: tokenRecord.device, // garder même device si existait
      expires_at: newExpiresAt,
    },
  });

  // Générer un nouveau access token
  const user = await prisma.user.findUnique({ where: { id: tokenRecord.user_id } });

  const newAccessToken = jwt.sign(
    { id: user.id, email: user.email, role: user.role },
    process.env.JWT_SECRET || 'secretkey',
    { expiresIn: '15m' }
  );

  return {
    accessToken: newAccessToken,
    refreshToken: newRefreshToken,
  };
};

/**
 * Logout → supprime le refresh token
 */
export const logoutUser = async (refreshToken) => {
  await prisma.refreshToken.deleteMany({
    where: { token: refreshToken },
  });

  return { message: 'Déconnecté avec succès' };
};
