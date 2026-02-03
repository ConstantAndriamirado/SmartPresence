import groupService from "../services/group.service.js";

class GroupController {
  async create(req, res) {
    try {
      const group = await groupService.createGroup(req.body);
      res.status(201).json({ data: group });
    } catch (err) {
      console.error('Group create error:', err);
      res.status(500).json({ error: err.message });
    }
  }

  async getAll(req, res) {
    try {
      const groups = await groupService.getAllGroups();
      res.json({ data: groups });
    } catch (err) {
      console.error('Group getAll error:', err);
      res.status(500).json({ error: err.message });
    }
  }

  async getOne(req, res) {
    try {
      const group = await groupService.getGroupById(req.params.id);
      if (!group) return res.status(404).json({ error: 'Group not found' });
      res.json({ data: group });
    } catch (err) {
      console.error('Group getOne error:', err);
      res.status(500).json({ error: err.message });
    }
  }

  async update(req, res) {
    try {
      const updated = await groupService.updateGroup(req.params.id, req.body);
      res.json({ data: updated });
    } catch (err) {
      console.error('Group update error:', err);
      res.status(500).json({ error: err.message });
    }
  }

  async delete(req, res) {
    try {
      await groupService.deleteGroup(req.params.id);
      res.json({ data: { message: 'Group deleted successfully' } });
    } catch (err) {
      console.error('Group delete error:', err);
      res.status(500).json({ error: err.message });
    }
  }
}

export default new GroupController();
