import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../api/client';

export default function TicketCreate() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [form, setForm] = useState({ title: '', description: '', assignedUserId: '' });
  const [members, setMembers] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => {
    api.get(`/projects/${id}`).then(res => setMembers(res.data.members));
  }, [id]);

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
        assignedUserId: form.assignedUserId ? Number(form.assignedUserId) : undefined,
      };
      await api.post(`/projects/${id}/tickets`, payload);
      navigate(`/projects/${id}/board`);
    } catch (err) {
      setError(err.response?.data?.errors?.[0] || err.response?.data?.error || 'Error al crear el ticket');
    }
  }

  return (
    <div className="container">
      <h1 className="page-title">Nuevo ticket</h1>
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
            <button type="submit" className="btn-primary">Crear</button>
            <button type="button" className="btn-secondary" onClick={() => navigate(`/projects/${id}/board`)}>
              Cancelar
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
