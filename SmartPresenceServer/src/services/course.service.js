import prisma from '../db/prismaClient.js';

export const courseService = {
  async getAllCourses() {
    return prisma.course.findMany({ include: { teacher: true } });
  },

  async getCourseById(id) {
    return prisma.course.findUnique({
      where: { id: Number(id) },
      include: { teacher: true },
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
    return prisma.course.delete({ where: { id: Number(id) } });
  },
};
