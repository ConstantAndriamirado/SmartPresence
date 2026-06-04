import prisma from '../db/prismaClient.js';

export const courseService = {
  async getAllCourses() {
    return prisma.course.findMany({
      include: {
        department: true,
        teacher: { select: { id: true, full_name: true, email: true } },
        studentCourses: true,
      },
      orderBy: { created_at: 'desc' },
    });
  },

  async getCourseById(id) {
    return prisma.course.findUnique({
      where: { id: Number(id) },
      include: {
        department: true,
        teacher: { select: { id: true, full_name: true, email: true } },
        sessions: true,
        studentCourses: true,
      },
    });
  },

  async _generateUniqueCode() {
    const prefix = 'BD';
    for (let i = 0; i < 10; i++) {
      const candidate = `${prefix}${Math.floor(100 + Math.random() * 900)}`;
      const existing = await prisma.course.findUnique({ where: { code: candidate } });
      if (!existing) return candidate;
    }
    throw new Error('Impossible de générer un code unique pour le cours.');
  },

  async createCourse(data) {
    if (!data.code) {
      data.code = await this._generateUniqueCode();
    }
    return prisma.course.create({ data });
  },

  async updateCourse(id, data) {
    // Le code du cours ne peut pas être modifié
    if (data.code) {
      delete data.code;
    }
    return prisma.course.update({
      where: { id: Number(id) },
      data,
    });
  },

  async deleteCourse(id) {
    return prisma.course.delete({
      where: { id: Number(id) },
    });
  },
};

