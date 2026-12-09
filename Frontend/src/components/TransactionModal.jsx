import { useEffect, useState } from 'react';
import { todayISO } from '../utils/format';

const emptyForm = () => ({
  type: 'expense',
  description: '',
  amount: '',
  date: todayISO(),
  category_id: '',
});

// "transaction" preenchido = edição; null = novo lançamento
export default function TransactionModal({ show, onClose, onSave, categories, transaction }) {
  const [form, setForm] = useState(emptyForm());
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!show) return;
    setError('');
    setForm(
      transaction
        ? {
            type: transaction.type,
            description: transaction.description,
            amount: String(transaction.amount),
            date: transaction.date,
            category_id: transaction.category_id || '',
          }
        : emptyForm()
    );
  }, [show, transaction]);

  if (!show) return null;

  const set = (field) => (e) => setForm((f) => ({ ...f, [field]: e.target.value }));
  const availableCategories = categories.filter((c) => c.type === form.type);

  function changeType(type) {
    // ao trocar o tipo, limpa a categoria (ela pertence a um tipo específico)
    setForm((f) => ({ ...f, type, category_id: '' }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setSaving(true);
    try {
      await onSave({
        ...form,
        amount: Number(String(form.amount).replace(',', '.')),
        category_id: form.category_id || null,
      });
      onClose();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <>
      <div className="modal d-block" tabIndex="-1" role="dialog">
        <div className="modal-dialog modal-dialog-centered">
          <form className="modal-content" onSubmit={handleSubmit}>
            <div className="modal-header">
              <h5 className="modal-title">{transaction ? 'Editar lançamento' : 'Novo lançamento'}</h5>
              <button type="button" className="btn-close" onClick={onClose} aria-label="Fechar" />
            </div>

            <div className="modal-body">
              {error && <div className="alert alert-danger py-2">{error}</div>}

              <div className="btn-group w-100 mb-3" role="group">
                <button
                  type="button"
                  className={`btn ${form.type === 'expense' ? 'btn-danger' : 'btn-outline-danger'}`}
                  onClick={() => changeType('expense')}
                >
                  Despesa
                </button>
                <button
                  type="button"
                  className={`btn ${form.type === 'income' ? 'btn-success' : 'btn-outline-success'}`}
                  onClick={() => changeType('income')}
                >
                  Receita
                </button>
              </div>

              <div className="mb-3">
                <label className="form-label">Descrição</label>
                <input
                  className="form-control"
                  value={form.description}
                  onChange={set('description')}
                  maxLength={120}
                  required
                  autoFocus
                />
              </div>

              <div className="row g-3 mb-3">
                <div className="col-6">
                  <label className="form-label">Valor (R$)</label>
                  <input
                    className="form-control"
                    type="number"
                    step="0.01"
                    min="0.01"
                    value={form.amount}
                    onChange={set('amount')}
                    required
                  />
                </div>
                <div className="col-6">
                  <label className="form-label">Data</label>
                  <input className="form-control" type="date" value={form.date} onChange={set('date')} required />
                </div>
              </div>

              <div>
                <label className="form-label">Categoria</label>
                <select className="form-select" value={form.category_id} onChange={set('category_id')}>
                  <option value="">Sem categoria</option>
                  {availableCategories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="modal-footer">
              <button type="button" className="btn btn-light" onClick={onClose}>
                Cancelar
              </button>
              <button type="submit" className="btn btn-success" disabled={saving}>
                {saving ? 'Salvando...' : 'Salvar'}
              </button>
            </div>
          </form>
        </div>
      </div>
      <div className="modal-backdrop show" />
    </>
  );
}
