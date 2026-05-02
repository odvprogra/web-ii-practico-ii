const router = require('express').Router();
const db = require('../db/database');
const auth = require('../middleware/auth');
const validate = require('../middleware/validate');
const { createTicketSchema, updateTicketSchema, statusSchema } = require('../schemas/ticketSchemas');

router.use(auth);

const transitions = {
  pending:     ['in_progress'],
  in_progress: ['pending', 'completed'],
  completed:   ['in_progress'],
};

function getProject(projectId) {
  return db.prepare('SELECT * FROM projects WHERE id = ?').get(projectId);
}

function isMember(projectId, userId) {
  return db.prepare(
    'SELECT 1 FROM project_members WHERE projectId = ? AND userId = ?'
  ).get(projectId, userId);
}

router.get('/:projectId/tickets', (req, res) => {
  const project = getProject(req.params.projectId);
  if (!project) return res.status(404).json({ error: 'Proyecto no encontrado' });
  if (!isMember(project.id, req.user.id)) return res.status(403).json({ error: 'Sin acceso' });

  const tickets = db.prepare(`
    SELECT t.*, u.name as assignedUserName
    FROM tickets t
    LEFT JOIN users u ON u.id = t.assignedUserId
    WHERE t.projectId = ?
    ORDER BY t.createdAt DESC
  `).all(project.id);

  res.json(tickets);
});

router.post('/:projectId/tickets', validate(createTicketSchema), (req, res) => {
  const project = getProject(req.params.projectId);
  if (!project) return res.status(404).json({ error: 'Proyecto no encontrado' });
  if (!isMember(project.id, req.user.id)) return res.status(403).json({ error: 'Sin acceso' });

  const { title, description, assignedUserId } = req.body;

  if (assignedUserId) {
    const memberCheck = isMember(project.id, assignedUserId);
    if (!memberCheck) return res.status(400).json({ error: 'El usuario asignado no es miembro del proyecto' });
  }

  const result = db.prepare(
    'INSERT INTO tickets (title, description, projectId, assignedUserId) VALUES (?, ?, ?, ?)'
  ).run(title, description || null, project.id, assignedUserId || null);

  const ticket = db.prepare('SELECT * FROM tickets WHERE id = ?').get(result.lastInsertRowid);
  res.status(201).json(ticket);
});

router.get('/:projectId/tickets/:id', (req, res) => {
  const project = getProject(req.params.projectId);
  if (!project) return res.status(404).json({ error: 'Proyecto no encontrado' });
  if (!isMember(project.id, req.user.id)) return res.status(403).json({ error: 'Sin acceso' });

  const ticket = db.prepare(`
    SELECT t.*, u.name as assignedUserName
    FROM tickets t
    LEFT JOIN users u ON u.id = t.assignedUserId
    WHERE t.id = ? AND t.projectId = ?
  `).get(req.params.id, project.id);

  if (!ticket) return res.status(404).json({ error: 'Ticket no encontrado' });
  res.json(ticket);
});

router.put('/:projectId/tickets/:id', validate(updateTicketSchema), (req, res) => {
  const project = getProject(req.params.projectId);
  if (!project) return res.status(404).json({ error: 'Proyecto no encontrado' });
  if (!isMember(project.id, req.user.id)) return res.status(403).json({ error: 'Sin acceso' });

  const ticket = db.prepare('SELECT * FROM tickets WHERE id = ? AND projectId = ?').get(req.params.id, project.id);
  if (!ticket) return res.status(404).json({ error: 'Ticket no encontrado' });

  const { title, description, assignedUserId } = req.body;

  if (assignedUserId !== undefined && assignedUserId !== null) {
    const memberCheck = isMember(project.id, assignedUserId);
    if (!memberCheck) return res.status(400).json({ error: 'El usuario asignado no es miembro del proyecto' });
  }

  db.prepare(
    'UPDATE tickets SET title = ?, description = ?, assignedUserId = ? WHERE id = ?'
  ).run(
    title ?? ticket.title,
    description !== undefined ? description : ticket.description,
    assignedUserId !== undefined ? assignedUserId : ticket.assignedUserId,
    ticket.id
  );

  res.json(db.prepare('SELECT * FROM tickets WHERE id = ?').get(ticket.id));
});

router.patch('/:projectId/tickets/:id/status', validate(statusSchema), (req, res) => {
  const project = getProject(req.params.projectId);
  if (!project) return res.status(404).json({ error: 'Proyecto no encontrado' });
  if (!isMember(project.id, req.user.id)) return res.status(403).json({ error: 'Sin acceso' });

  const ticket = db.prepare('SELECT * FROM tickets WHERE id = ? AND projectId = ?').get(req.params.id, project.id);
  if (!ticket) return res.status(404).json({ error: 'Ticket no encontrado' });

  const { status } = req.body;

  if (!transitions[ticket.status].includes(status)) {
    return res.status(400).json({ error: `No se puede pasar de ${ticket.status} a ${status}` });
  }

  if (status === 'in_progress' && !ticket.assignedUserId) {
    return res.status(400).json({ error: 'El ticket debe tener un usuario asignado antes de iniciarse' });
  }

  db.prepare('UPDATE tickets SET status = ? WHERE id = ?').run(status, ticket.id);
  res.json(db.prepare('SELECT * FROM tickets WHERE id = ?').get(ticket.id));
});

router.delete('/:projectId/tickets/:id', (req, res) => {
  const project = getProject(req.params.projectId);
  if (!project) return res.status(404).json({ error: 'Proyecto no encontrado' });
  if (!isMember(project.id, req.user.id)) return res.status(403).json({ error: 'Sin acceso' });

  const ticket = db.prepare('SELECT * FROM tickets WHERE id = ? AND projectId = ?').get(req.params.id, project.id);
  if (!ticket) return res.status(404).json({ error: 'Ticket no encontrado' });

  db.prepare('DELETE FROM tickets WHERE id = ?').run(ticket.id);
  res.status(204).send();
});

module.exports = router;
