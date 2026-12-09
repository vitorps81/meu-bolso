import { useCallback, useEffect, useState } from 'react';
import TransactionModal from '../components/TransactionModal';
import CategoryManager from '../components/CategoryManager';
import { transactionsApi, categoriesApi } from '../services/api';
import { formatBRL, formatDate } from '../utils/format';

const emptyFilters = { month: '', type: '', category_id: '', search: '' };

export default function Transactions() {
  const [transactions, setTransactions] = useState([]);
  const [categories, setCategories] = useState([]);
  const [filters, setFilters] = useState(emptyFilters);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [categoriesOpen, setCategoriesOpen] = useState(false);

  const loadCategories = useCallback(async () => {
    setCategories(await categoriesApi.list());
  }, []);

  const loadTransactions = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      setTransactions(await transactionsApi.list(filters));
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    loadCategories().catch((err) => setError(err.message));
  }, [loadCategories]);

  useEffect(() => {
    // pequeno atraso para não consultar a API a cada tecla digitada na busca
    const timer = setTimeout(loadTransactions, 250);
    return () => clearTimeout(timer);
  }, [loadTransactions]);

  const setFilter = (field) => (e) => setFilters({ ...filters, [field]: e.target.value });

  function openNew() {
    setEditing(null);
    setModalOpen(true);
  }

  function openEdit(t) {
    setEditing(t);
    setModalOpen(true);
  }

  async function handleSave(data) {
    if (editing) await transactionsApi.update(editing.id, data);
    else await transactionsApi.create(data);
    await loadTransactions();
  }

  async function handleDelete(t) {
    if (!window.confirm(`Excluir o lançamento "${t.description}"?`)) return;
    try {
      await transactionsApi.remove(t.id);
      await loadTransactions();
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleCategoriesChanged() {
    await loadCategories();
    await loadTransactions();
  }

  const income = transactions.filter((t) => t.type === 'income').reduce((s, t) => s + Number(t.amount), 0);
  const expense = transactions.filter((t) => t.type === 'expense').reduce((s, t) => s + Number(t.amount), 0);

  return (
    <>
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
        <h1 className="page-title mb-0">Lançamentos</h1>
        <div className="d-flex gap-2">
          <button className="btn btn-outline-secondary" onClick={() => setCategoriesOpen(true)}>
            <i className="bi bi-tags" /> Categorias
          </button>
          <button className="btn btn-success" onClick={openNew}>
            <i className="bi bi-plus-lg" /> Novo
          </button>
        </div>
      </div>

      <div className="card mb-3">
        <div className="card-body">
          <div className="row g-2">
            <div className="col-6 col-md-3">
              <label className="form-label small mb-1">Mês</label>
              <input type="month" className="form-control" value={filters.month} onChange={setFilter('month')} />
            </div>
            <div className="col-6 col-md-2">
              <label className="form-label small mb-1">Tipo</label>
              <select className="form-select" value={filters.type} onChange={setFilter('type')}>
                <option value="">Todos</option>
                <option value="income">Receitas</option>
                <option value="expense">Despesas</option>
              </select>
            </div>
            <div className="col-6 col-md-3">
              <label className="form-label small mb-1">Categoria</label>
              <select className="form-select" value={filters.category_id} onChange={setFilter('category_id')}>
                <option value="">Todas</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="col-6 col-md-3">
              <label className="form-label small mb-1">Buscar</label>
              <input className="form-control" placeholder="Descrição..." value={filters.search} onChange={setFilter('search')} />
            </div>
            <div className="col-12 col-md-1 d-flex align-items-end">
              <button className="btn btn-light w-100" onClick={() => setFilters(emptyFilters)} title="Limpar filtros">
                <i className="bi bi-eraser" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {error && <div className="alert alert-danger">{error}</div>}

      <div className="card">
        <div className="table-responsive">
          <table className="table table-hover align-middle mb-0">
            <thead className="table-light">
              <tr>
                <th>Data</th>
                <th>Descrição</th>
                <th>Categoria</th>
                <th className="text-end">Valor</th>
                <th style={{ width: 100 }} />
              </tr>
            </thead>
            <tbody>
              {loading && (
                <tr>
                  <td colSpan="5" className="text-center text-muted py-4">
                    Carregando...
                  </td>
                </tr>
              )}
              {!loading && transactions.length === 0 && (
                <tr>
                  <td colSpan="5" className="text-center text-muted py-4">
                    Nenhum lançamento encontrado.
                  </td>
                </tr>
              )}
              {!loading &&
                transactions.map((t) => (
                  <tr key={t.id}>
                    <td className="text-nowrap">{formatDate(t.date)}</td>
                    <td>{t.description}</td>
                    <td>
                      {t.category ? (
                        <span className="badge category-badge" style={{ background: t.category.color }}>
                          {t.category.name}
                        </span>
                      ) : (
                        <span className="text-muted">—</span>
                      )}
                    </td>
                    <td className={`text-end text-nowrap fw-semibold ${t.type === 'income' ? 'text-success' : 'text-danger'}`}>
                      {t.type === 'income' ? '+' : '-'} {formatBRL(t.amount)}
                    </td>
                    <td className="text-end text-nowrap">
                      <button className="btn btn-sm btn-outline-secondary me-1" onClick={() => openEdit(t)} title="Editar">
                        <i className="bi bi-pencil" />
                      </button>
                      <button className="btn btn-sm btn-outline-danger" onClick={() => handleDelete(t)} title="Excluir">
                        <i className="bi bi-trash" />
                      </button>
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
        <div className="card-footer d-flex flex-wrap justify-content-end gap-3 small">
          <span className="text-success">Receitas: {formatBRL(income)}</span>
          <span className="text-danger">Despesas: {formatBRL(expense)}</span>
          <strong>Saldo: {formatBRL(income - expense)}</strong>
        </div>
      </div>

      <TransactionModal
        show={modalOpen}
        onClose={() => setModalOpen(false)}
        onSave={handleSave}
        categories={categories}
        transaction={editing}
      />
      <CategoryManager
        show={categoriesOpen}
        onClose={() => setCategoriesOpen(false)}
        categories={categories}
        onChanged={handleCategoriesChanged}
      />
    </>
  );
}
