import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/client';

export default function ProjectList() {
  const [projects, setProjects] = useState([]);

  useEffect(() => {
    api.get('/projects').then(res => setProjects(res.data));
  }, []);

  return (
    <div className="container">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
        <h1 className="page-title" style={{ margin: 0 }}>Mis proyectos</h1>
        <Link to="/projects/new">
          <button className="btn-primary">+ Nuevo proyecto</button>
        </Link>
      </div>

      {projects.length === 0 ? (
        <p style={{ color: '#5e6c84' }}>No tenés proyectos todavía.</p>
      ) : (
        <div className="grid-2">
          {projects.map(p => (
            <div className="card" key={p.id}>
              <h3 style={{ marginBottom: '6px' }}>{p.name}</h3>
              <p style={{ fontSize: '13px', color: '#5e6c84', marginBottom: '12px' }}>
                {p.description || 'Sin descripción'}
              </p>
              <div style={{ display: 'flex', gap: '8px' }}>
                <Link to={`/projects/${p.id}`}>
                  <button className="btn-secondary">Ver detalle</button>
                </Link>
                <Link to={`/projects/${p.id}/board`}>
                  <button className="btn-primary">Tablero</button>
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
