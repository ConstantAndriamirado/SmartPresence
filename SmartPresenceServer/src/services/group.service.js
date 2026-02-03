import prisma from "../db/prismaClient.js";

class GroupService {
  async createGroup(data) {
    return prisma.group.create({
      data: {
        name: data.name,
        description: data.description || null,
      }
    });
  }

  async getAllGroups() {
    try {
      if (!prisma || !prisma.group || typeof prisma.group.findMany !== 'function') {
        console.error('Prisma group model not available on prisma client:', Object.keys(prisma || {}));
        return [];
      }
      return await prisma.group.findMany({ orderBy: { name: 'asc' } });
    } catch (err) {
      console.error('Error fetching groups from DB:', err && err.stack ? err.stack : err);
      return [];
    }
  }

  async getGroupById(id) {
    return prisma.group.findUnique({ where: { id: Number(id) } });
  }

  async updateGroup(id, data) {
    return prisma.group.update({
      where: { id: Number(id) },
      data: {
        name: data.name,
        description: data.description || null,
      }
    });
  }

  async deleteGroup(id) {
    return prisma.group.delete({ where: { id: Number(id) } });
  }
}

export default new GroupService();
