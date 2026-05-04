import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../api/client';

export default function TicketEdit() {
  const { id, tid } = useParams();
  const navigate = useNavigate();
  const [form, setForm] = useState({ title: '', description: '', assignedUserId: '' });
  const [members, setMembers] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => {
    Promise.all([
      api.get(`/projects/${id}`),
      api.get(`/projects/${id}/tickets/${tid}`),
    ]).then(([projRes, ticketRes]) => {
      setMembers(projRes.data.members);
      const t = ticketRes.data;
      setForm({
        title: t.title,
        description: t.description || '',
        assignedUserId: t.assignedUserId ? String(t.assignedUserId) : '',
      });
    });
  }, [id, tid]);

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    try {
      const payload = {
        title: form.title,
        description: form.description || undefined,
        assignedUserId: form.assignedUserId ? Number(form.assignedUserId) : null,
      };
      await api.put(`/projects/${id}/tickets/${tid}`, payload);
      navigate(`/projects/${id}/board`);
    } catch (err) {
      setError(err.response?.data?.errors?.[0] || err.response?.data?.error || 'Error al guardar');
    }
  }

  return (
    <div className="container">
      <h1 className="page-title">Editar ticket</h1>
      <div className="card" style={{ maxWidth: '500px' }}>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Título</label>
            <input name="title" value={form.title} onChange={handleChange} required />
          </div>
          <div className="form-group">
            <label>Descripción</label>
            <textarea name="description" rows={3} value={form.description} onChange={handleChange} />
          </div>
          <div className="form-group">
            <label>Asignar a</label>
            <select name="assignedUserId" value={form.assignedUserId} onChange={handleChange}>
              <option value="">Sin asignar</option>
              {members.map(m => (
                <option key={m.id} value={m.id}>{m.name}</option>
              ))}
            </select>
          </div>
          {error && <p className="error-msg">{error}</p>}
          <div style={{ display: 'flex', gap: '8px' }}>
            <button type="submit" className="btn-primary">Guardar</button>
            <button type="button" className="btn-secondary" onClick={() => navigate(`/projects/${id}/board`)}>
              Cancelar
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
