import prisma from "../db/prismaClient.js";

class DepartmentService {
  async createDepartment(data) {
    return prisma.department.create({
      data
    });
  }

  async getAllDepartments() {
    return prisma.department.findMany({
      include: {
        courses: true
      }
    });
  }

  async getDepartmentById(id) {
    return prisma.department.findUnique({
      where: { id: Number(id) },
      include: { courses: true }
    });
  }

  async updateDepartment(id, data) {
    return prisma.department.update({
      where: { id: Number(id) },
      data
    });
  }

  async deleteDepartment(id) {
    return prisma.department.delete({
      where: { id: Number(id) }
    });
  }
}

export default new DepartmentService();
