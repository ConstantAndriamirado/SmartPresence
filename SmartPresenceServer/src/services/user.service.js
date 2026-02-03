import prisma from '../db/prismaClient.js';
import bcrypt from 'bcrypt';

export const userService = {
  async getAllUsers() {
    return prisma.user.findMany({
      select: {
        id: true,
        full_name: true,
        email: true,
        role: true,
        photo_url: true,
        student_number: true,
        gender: true,
        created_at: true,
      },
      orderBy: { created_at: 'desc' },
    });
  },

  async getUserById(id) {
    return prisma.user.findUnique({
      where: { id: Number(id) },
      select: {
        id: true,
        full_name: true,
        email: true,
        role: true,
        photo_url: true,
        student_number: true,
        gender: true,
        created_at: true,
      },
    });
  },

  async createUser(data) {
    const hashedPassword = await bcrypt.hash(data.password, 10);

    let studentNumber = null;
    // Auto-generate student number for student role (1000-9999)
    if (data.role === 'student') {
      const maxStudentNumber = await prisma.user.aggregate({
        where: { role: 'student', student_number: { not: null } },
        _max: { student_number: true },
      });
      studentNumber = (maxStudentNumber._max.student_number || 999) + 1;
      if (studentNumber < 1000) studentNumber = 1000;
    }

    return prisma.user.create({
      data: {
        full_name: data.full_name,
        email: data.email,
        password_hash: hashedPassword,
        role: data.role || 'student',
        photo_url: data.photo_url || null,
        student_number: studentNumber,
        gender: data.gender || null, // "H" or "F"
      },
      select: {
        id: true,
        full_name: true,
        email: true,
        role: true,
        student_number: true,
        gender: true,
        created_at: true,
      },
    });
  },

  async updateUser(id, data) {
    const updateData = { ...data };
    if (data.password) {
      updateData.password_hash = await bcrypt.hash(data.password, 10);
      delete updateData.password;
    }

    return prisma.user.update({
      where: { id: Number(id) },
      data: updateData,
      select: {
        id: true,
        full_name: true,
        email: true,
        role: true,
        photo_url: true,
        updated_at: true,
      },
    });
  },

  async deleteUser(id) {
    return prisma.user.delete({ where: { id: Number(id) } });
  },
};
