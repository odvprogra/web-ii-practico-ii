const router = require('express').Router();
const db = require('../db/database');
const auth = require('../middleware/auth');
const validate = require('../middleware/validate');
const { createProjectSchema, addMemberSchema } = require('../schemas/projectSchemas');

router.use(auth);

router.get('/', (req, res) => {
  const projects = db.prepare(`
    SELECT p.* FROM projects p
    INNER JOIN project_members pm ON pm.projectId = p.id
    WHERE pm.userId = ?
    ORDER BY p.createdAt DESC
  `).all(req.user.id);

  res.json(projects);
});

router.post('/', validate(createProjectSchema), (req, res) => {
  const { name, description } = req.body;

  const result = db.prepare(
    'INSERT INTO projects (name, description, ownerId) VALUES (?, ?, ?)'
  ).run(name, description || null, req.user.id);

  db.prepare(
    'INSERT INTO project_members (projectId, userId) VALUES (?, ?)'
  ).run(result.lastInsertRowid, req.user.id);

  const project = db.prepare('SELECT * FROM projects WHERE id = ?').get(result.lastInsertRowid);
  res.status(201).json(project);
});

router.get('/:id', (req, res) => {
  const project = db.prepare('SELECT * FROM projects WHERE id = ?').get(req.params.id);
  if (!project) return res.status(404).json({ error: 'Proyecto no encontrado' });

  const member = db.prepare(
    'SELECT 1 FROM project_members WHERE projectId = ? AND userId = ?'
  ).get(project.id, req.user.id);
  if (!member) return res.status(403).json({ error: 'Sin acceso' });

  const members = db.prepare(`
    SELECT u.id, u.name, u.email FROM users u
    INNER JOIN project_members pm ON pm.userId = u.id
    WHERE pm.projectId = ?
  `).all(project.id);

  res.json({ ...project, members });
});

router.put('/:id', validate(createProjectSchema), (req, res) => {
  const project = db.prepare('SELECT * FROM projects WHERE id = ?').get(req.params.id);
  if (!project) return res.status(404).json({ error: 'Proyecto no encontrado' });
  if (project.ownerId !== req.user.id) return res.status(403).json({ error: 'Solo el owner puede editar' });

  db.prepare(
    'UPDATE projects SET name = ?, description = ? WHERE id = ?'
  ).run(req.body.name, req.body.description || null, project.id);

  res.json(db.prepare('SELECT * FROM projects WHERE id = ?').get(project.id));
});

router.post('/:id/members', validate(addMemberSchema), (req, res) => {
  const project = db.prepare('SELECT * FROM projects WHERE id = ?').get(req.params.id);
  if (!project) return res.status(404).json({ error: 'Proyecto no encontrado' });
  if (project.ownerId !== req.user.id) return res.status(403).json({ error: 'Solo el owner puede agregar miembros' });

  const newUser = db.prepare('SELECT id, name, email FROM users WHERE email = ?').get(req.body.email);
  if (!newUser) return res.status(404).json({ error: 'Usuario no encontrado' });

  const already = db.prepare(
    'SELECT 1 FROM project_members WHERE projectId = ? AND userId = ?'
  ).get(project.id, newUser.id);
  if (already) return res.status(409).json({ error: 'El usuario ya es miembro' });

  db.prepare('INSERT INTO project_members (projectId, userId) VALUES (?, ?)').run(project.id, newUser.id);
  res.status(201).json(newUser);
});

router.delete('/:id/members/:userId', (req, res) => {
  const project = db.prepare('SELECT * FROM projects WHERE id = ?').get(req.params.id);
  if (!project) return res.status(404).json({ error: 'Proyecto no encontrado' });
  if (project.ownerId !== req.user.id) return res.status(403).json({ error: 'Solo el owner puede quitar miembros' });

  const targetId = Number(req.params.userId);
  if (targetId === project.ownerId) return res.status(400).json({ error: 'No puedes quitar al owner' });

  db.prepare(
    'DELETE FROM project_members WHERE projectId = ? AND userId = ?'
  ).run(project.id, targetId);

  res.status(204).send();
});

module.exports = router;
