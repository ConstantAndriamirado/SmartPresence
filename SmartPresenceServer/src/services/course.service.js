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

  async createCourse(data) {
    return prisma.course.create({ data });
  },

  async updateCourse(id, data) {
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

