import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../api/client';
import KanbanColumn from '../components/KanbanColumn';

const STATUSES = ['pending', 'in_progress', 'completed'];

export default function KanbanBoard() {
  const { id } = useParams();
  const [tickets, setTickets] = useState([]);
  const [project, setProject] = useState(null);

  async function load() {
    const [projRes, tickRes] = await Promise.all([
      api.get(`/projects/${id}`),
      api.get(`/projects/${id}/tickets`),
    ]);
    setProject(projRes.data);
    setTickets(tickRes.data);
  }

  useEffect(() => { load(); }, [id]);

  async function handleStatusChange(ticketId, status) {
    try {
      await api.patch(`/projects/${id}/tickets/${ticketId}/status`, { status });
      load();
    } catch (err) {
      alert(err.response?.data?.error || 'No se puede cambiar el estado');
    }
  }

  async function handleDelete(ticketId) {
    if (!confirm('¿Eliminar este ticket?')) return;
    await api.delete(`/projects/${id}/tickets/${ticketId}`);
    load();
  }

  return (
    <div className="container" style={{ maxWidth: '1200px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
        <div>
          <h1 className="page-title" style={{ marginBottom: '2px' }}>{project?.name}</h1>
          <Link to={`/projects/${id}`} style={{ fontSize: '13px' }}>← Volver al proyecto</Link>
        </div>
        <Link to={`/projects/${id}/tickets/new`}>
          <button className="btn-primary">+ Nuevo ticket</button>
        </Link>
      </div>

      <div className="kanban-board">
        {STATUSES.map(status => (
          <KanbanColumn
            key={status}
            status={status}
            projectId={id}
            tickets={tickets.filter(t => t.status === status)}
            onStatusChange={handleStatusChange}
            onDelete={handleDelete}
          />
        ))}
      </div>
    </div>
  );
}
