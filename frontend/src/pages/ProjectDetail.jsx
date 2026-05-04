import { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';

export default function ProjectDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [project, setProject] = useState(null);
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({ name: '', description: '' });
  const [memberEmail, setMemberEmail] = useState('');
  const [error, setError] = useState('');
  const [memberError, setMemberError] = useState('');

  async function load() {
    const res = await api.get(`/projects/${id}`);
    setProject(res.data);
    setForm({ name: res.data.name, description: res.data.description || '' });
  }

  useEffect(() => { load(); }, [id]);

  async function handleSave(e) {
    e.preventDefault();
    setError('');
    try {
      await api.put(`/projects/${id}`, form);
      setEditing(false);
      load();
    } catch (err) {
      setError(err.response?.data?.errors?.[0] || 'Error al guardar');
    }
  }

  async function handleAddMember(e) {
    e.preventDefault();
    setMemberError('');
    try {
      await api.post(`/projects/${id}/members`, { email: memberEmail });
      setMemberEmail('');
      load();
    } catch (err) {
      setMemberError(err.response?.data?.error || 'Error al agregar miembro');
    }
  }

  async function handleRemoveMember(userId) {
    try {
      await api.delete(`/projects/${id}/members/${userId}`);
      load();
    } catch (err) {
      alert(err.response?.data?.error || 'Error al quitar miembro');
    }
  }

  if (!project) return <div className="container">Cargando...</div>;

  const isOwner = project.ownerId === user?.id;

  return (
    <div className="container">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '20px' }}>
        <div>
          {editing ? (
            <form onSubmit={handleSave} style={{ maxWidth: '400px' }}>
              <div className="form-group">
                <label>Nombre</label>
                <input value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} required />
              </div>
              <div className="form-group">
                <label>Descripción</label>
                <textarea rows={2} value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} />
              </div>
              {error && <p className="error-msg">{error}</p>}
              <div style={{ display: 'flex', gap: '8px' }}>
                <button type="submit" className="btn-primary">Guardar</button>
                <button type="button" className="btn-secondary" onClick={() => setEditing(false)}>Cancelar</button>
              </div>
            </form>
          ) : (
            <>
              <h1 className="page-title" style={{ marginBottom: '4px' }}>{project.name}</h1>
              <p style={{ color: '#5e6c84', fontSize: '14px' }}>{project.description || 'Sin descripción'}</p>
            </>
          )}
        </div>
        <div style={{ display: 'flex', gap: '8px' }}>
          {isOwner && !editing && (
            <button className="btn-secondary" onClick={() => setEditing(true)}>Editar</button>
          )}
          <Link to={`/projects/${id}/board`}>
            <button className="btn-primary">Ver tablero</button>
          </Link>
          <Link to={`/projects/${id}/tickets/new`}>
            <button className="btn-primary">+ Ticket</button>
          </Link>
        </div>
      </div>

      <div className="card">
        <h3 style={{ marginBottom: '10px' }}>Miembros</h3>
        <ul className="members-list">
          {project.members.map(m => (
            <li key={m.id}>
              <span>{m.name} — <span style={{ color: '#5e6c84' }}>{m.email}</span></span>
              {isOwner && m.id !== project.ownerId && (
                <button className="btn-danger" style={{ fontSize: '12px', padding: '3px 8px' }}
                  onClick={() => handleRemoveMember(m.id)}>
                  Quitar
                </button>
              )}
            </li>
          ))}
        </ul>

        {isOwner && (
          <form onSubmit={handleAddMember} style={{ display: 'flex', gap: '8px', marginTop: '12px' }}>
            <input
              type="email"
              placeholder="Email del usuario a agregar"
              value={memberEmail}
              onChange={e => setMemberEmail(e.target.value)}
              required
            />
            <button type="submit" className="btn-primary" style={{ whiteSpace: 'nowrap' }}>Agregar</button>
          </form>
        )}
        {memberError && <p className="error-msg">{memberError}</p>}
      </div>
    </div>
  );
}
