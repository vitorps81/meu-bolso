import { useState } from 'react';
import { categoriesApi } from '../services/api';

// Modal para criar, editar e excluir categorias.
export default function CategoryManager({ show, onClose, categories, onChanged }) {
  const [form, setForm] = useState({ name: '', type: 'expense', color: '#6366f1' });
  const [editingId, setEditingId] = useState(null);
  const [error, setError] = useState('');

  if (!show) return null;

  function reset() {
    setForm({ name: '', type: 'expense', color: '#6366f1' });
    setEditingId(null);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    try {
      if (editingId) await categoriesApi.update(editingId, form);
      else await categoriesApi.create(form);
      reset();
      await onChanged();
    } catch (err) {
      setError(err.message);
    }
  }

  function startEdit(c) {
    setEditingId(c.id);
    setForm({ name: c.name, type: c.type, color: c.color });
  }

  async function handleDelete(c) {
    if (!window.confirm(`Excluir a categoria "${c.name}"? Os lançamentos dela ficarão sem categoria.`)) return;
    setError('');
    try {
      await categoriesApi.remove(c.id);
      if (editingId === c.id) reset();
      await onChanged();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <>
      <div className="modal d-block" tabIndex="-1" role="dialog">
        <div className="modal-dialog modal-dialog-centered modal-dialog-scrollable">
          <div className="modal-content">
            <div className="modal-header">
              <h5 className="modal-title">Categorias</h5>
              <button type="button" className="btn-close" onClick={onClose} aria-label="Fechar" />
            </div>

            <div className="modal-body">
              {error && <div className="alert alert-danger py-2">{error}</div>}

              <form className="row g-2 mb-3 align-items-end" onSubmit={handleSubmit}>
                <div className="col-12 col-sm-5">
                  <label className="form-label small mb-1">Nome</label>
                  <input
                    className="form-control"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    maxLength={40}
                    required
                  />
                </div>
                <div className="col-6 col-sm-3">
                  <label className="form-label small mb-1">Tipo</label>
                  <select
                    className="form-select"
                    value={form.type}
                    onChange={(e) => setForm({ ...form, type: e.target.value })}
                  >
                    <option value="expense">Despesa</option>
                    <option value="income">Receita</option>
                  </select>
                </div>
                <div className="col-3 col-sm-1">
                  <label className="form-label small mb-1">Cor</label>
                  <input
                    type="color"
                    className="form-control form-control-color w-100"
                    value={form.color}
                    onChange={(e) => setForm({ ...form, color: e.target.value })}
                  />
                </div>
                <div className="col-9 col-sm-3 d-flex gap-1">
                  <button className="btn btn-success flex-grow-1" type="submit">
                    {editingId ? 'Salvar' : 'Adicionar'}
                  </button>
                  {editingId && (
                    <button className="btn btn-light" type="button" onClick={reset}>
                      <i className="bi bi-x-lg" />
                    </button>
                  )}
                </div>
              </form>

              <ul className="list-group">
                {categories.map((c) => (
                  <li key={c.id} className="list-group-item d-flex align-items-center gap-2">
                    <span className="color-dot" style={{ background: c.color }} />
                    <span className="flex-grow-1">{c.name}</span>
                    <span className={`badge ${c.type === 'income' ? 'text-bg-success' : 'text-bg-danger'}`}>
                      {c.type === 'income' ? 'Receita' : 'Despesa'}
                    </span>
                    <button className="btn btn-sm btn-outline-secondary" onClick={() => startEdit(c)} title="Editar">
                      <i className="bi bi-pencil" />
                    </button>
                    <button className="btn btn-sm btn-outline-danger" onClick={() => handleDelete(c)} title="Excluir">
                      <i className="bi bi-trash" />
                    </button>
                  </li>
                ))}
                {categories.length === 0 && <li className="list-group-item text-muted">Nenhuma categoria.</li>}
              </ul>
            </div>
          </div>
        </div>
      </div>
      <div className="modal-backdrop show" />
    </>
  );
}
