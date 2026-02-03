import prisma from "../db/prismaClient.js";

class ClassroomService {
  async createClassroom(data) {
    return prisma.classroom.create({
      data: {
        name: data.name,
        capacity: data.capacity ? Number(data.capacity) : null,
        location: data.location,
        description: data.description,
      }
    });
  }

  async getAllClassrooms() {
    return prisma.classroom.findMany({
      orderBy: { name: 'asc' }
    });
  }

  async getClassroomById(id) {
    return prisma.classroom.findUnique({
      where: { id: Number(id) }
    });
  }

  async updateClassroom(id, data) {
    return prisma.classroom.update({
      where: { id: Number(id) },
      data: {
        name: data.name,
        capacity: data.capacity ? Number(data.capacity) : undefined,
        location: data.location,
        description: data.description,
      }
    });
  }

  async deleteClassroom(id) {
    return prisma.classroom.delete({
      where: { id: Number(id) }
    });
  }
}

export default new ClassroomService();
