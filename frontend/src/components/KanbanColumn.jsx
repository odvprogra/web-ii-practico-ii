import { Link } from 'react-router-dom';

const labels = {
  pending:     'Pendiente',
  in_progress: 'En progreso',
  completed:   'Completado',
};

const nextStatus = {
  pending:     'in_progress',
  in_progress: 'completed',
  completed:   null,
};

const prevStatus = {
  pending:     null,
  in_progress: 'pending',
  completed:   'in_progress',
};

export default function KanbanColumn({ status, tickets, projectId, onStatusChange, onDelete }) {
  return (
    <div className="kanban-col">
      <h3>{labels[status]}</h3>
      {tickets.length === 0 && (
        <p style={{ fontSize: '13px', color: '#8993a4' }}>Sin tickets</p>
      )}
      {tickets.map(t => (
        <div className="ticket-card" key={t.id}>
          <h4>{t.title}</h4>
          {t.assignedUserName && (
            <p className="assigned">Asignado: {t.assignedUserName}</p>
          )}
          <div className="actions">
            {prevStatus[status] && (
              <button className="btn-secondary" onClick={() => onStatusChange(t.id, prevStatus[status])}>
                ← Volver
              </button>
            )}
            {nextStatus[status] && (
              <button className="btn-primary" onClick={() => onStatusChange(t.id, nextStatus[status])}>
                Avanzar →
              </button>
            )}
            <Link to={`/projects/${projectId}/tickets/${t.id}/edit`}>
              <button className="btn-secondary">Editar</button>
            </Link>
            <button className="btn-danger" onClick={() => onDelete(t.id)}>Eliminar</button>
          </div>
        </div>
      ))}
    </div>
  );
}
