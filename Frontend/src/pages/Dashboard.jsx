import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
} from 'recharts';
import SummaryCard from '../components/SummaryCard';
import { transactionsApi, currencyApi } from '../services/api';
import { formatBRL, formatDate, formatMonth } from '../utils/format';

const CURRENCY_LABELS = { USD: 'Dólar', EUR: 'Euro', BTC: 'Bitcoin' };

export default function Dashboard() {
  const [summary, setSummary] = useState(null);
  const [quotes, setQuotes] = useState([]);
  const [quotesError, setQuotesError] = useState('');
  const [error, setError] = useState('');

  // conversor
  const [amount, setAmount] = useState('100');
  const [from, setFrom] = useState('BRL');
  const [to, setTo] = useState('USD');
  const [converted, setConverted] = useState(null);
  const [convertError, setConvertError] = useState('');

  useEffect(() => {
    transactionsApi.summary().then(setSummary).catch((err) => setError(err.message));
    currencyApi.quotes().then(setQuotes).catch((err) => setQuotesError(err.message));
  }, []);

  async function handleConvert(e) {
    e.preventDefault();
    setConvertError('');
    setConverted(null);
    try {
      setConverted(await currencyApi.convert(from, to, Number(amount)));
    } catch (err) {
      setConvertError(err.message);
    }
  }

  if (error) return <div className="alert alert-danger">{error}</div>;
  if (!summary) return <div className="spinner-border text-success" role="status" />;

  const { totals, expensesByCategory, monthly, recent } = summary;
  const monthlyData = monthly.map((m) => ({ ...m, label: formatMonth(m.month) }));

  return (
    <>
      <h1 className="page-title">Dashboard</h1>

      <div className="row g-3 mb-4">
        <div className="col-12 col-md-4">
          <SummaryCard title="Saldo" value={formatBRL(totals.balance)} icon="bi-wallet2" variant="primary" />
        </div>
        <div className="col-6 col-md-4">
          <SummaryCard title="Receitas" value={formatBRL(totals.income)} icon="bi-arrow-up-circle" variant="success" />
        </div>
        <div className="col-6 col-md-4">
          <SummaryCard title="Despesas" value={formatBRL(totals.expense)} icon="bi-arrow-down-circle" variant="danger" />
        </div>
      </div>

      <div className="row g-3 mb-4">
        <div className="col-12 col-lg-6">
          <div className="card h-100">
            <div className="card-body">
              <h2 className="h6 card-title">Despesas por categoria</h2>
              {expensesByCategory.length === 0 ? (
                <p className="text-muted mb-0">Sem despesas registradas.</p>
              ) : (
                <div className="chart-box">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie data={expensesByCategory} dataKey="total" nameKey="name" innerRadius={55} outerRadius={90}>
                        {expensesByCategory.map((c) => (
                          <Cell key={c.name} fill={c.color} />
                        ))}
                      </Pie>
                      <Tooltip formatter={(v) => formatBRL(v)} />
                      <Legend />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="col-12 col-lg-6">
          <div className="card h-100">
            <div className="card-body">
              <h2 className="h6 card-title">Receitas x Despesas (últimos meses)</h2>
              {monthlyData.length === 0 ? (
                <p className="text-muted mb-0">Sem dados ainda.</p>
              ) : (
                <div className="chart-box">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={monthlyData}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} />
                      <XAxis dataKey="label" />
                      <YAxis width={70} tickFormatter={(v) => `R$ ${v}`} />
                      <Tooltip formatter={(v) => formatBRL(v)} />
                      <Legend />
                      <Bar dataKey="income" name="Receitas" fill="#16a34a" radius={[4, 4, 0, 0]} />
                      <Bar dataKey="expense" name="Despesas" fill="#dc2626" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="row g-3">
        <div className="col-12 col-lg-6">
          <div className="card h-100">
            <div className="card-body">
              <div className="d-flex justify-content-between align-items-center mb-2">
                <h2 className="h6 card-title mb-0">Últimos lançamentos</h2>
                <Link to="/lancamentos" className="small">
                  Ver todos
                </Link>
              </div>
              {recent.length === 0 ? (
                <p className="text-muted mb-0">Nenhum lançamento ainda.</p>
              ) : (
                <ul className="list-group list-group-flush">
                  {recent.map((t) => (
                    <li key={t.id} className="list-group-item px-0 d-flex justify-content-between">
                      <div>
                        <div>{t.description}</div>
                        <small className="text-muted">
                          {formatDate(t.date)} · {t.category?.name || 'Sem categoria'}
                        </small>
                      </div>
                      <strong className={t.type === 'income' ? 'text-success' : 'text-danger'}>
                        {t.type === 'income' ? '+' : '-'} {formatBRL(t.amount)}
                      </strong>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </div>

        <div className="col-12 col-lg-6">
          <div className="card h-100">
            <div className="card-body">
              <h2 className="h6 card-title">
                <i className="bi bi-currency-exchange me-1" />
                Cotações (AwesomeAPI)
              </h2>

              {quotesError ? (
                <div className="alert alert-warning py-2">{quotesError}</div>
              ) : quotes.length === 0 ? (
                <div className="spinner-border spinner-border-sm text-success" />
              ) : (
                <ul className="list-group list-group-flush mb-3">
                  {quotes.map((q) => (
                    <li key={q.code} className="list-group-item px-0 d-flex justify-content-between">
                      <span>{CURRENCY_LABELS[q.code] || q.code}</span>
                      <span>
                        <strong>{formatBRL(q.bid)}</strong>{' '}
                        <small className={q.pctChange >= 0 ? 'text-success' : 'text-danger'}>
                          {q.pctChange >= 0 ? '▲' : '▼'} {Math.abs(q.pctChange).toFixed(2)}%
                        </small>
                      </span>
                    </li>
                  ))}
                </ul>
              )}

              <form className="row g-2 align-items-end" onSubmit={handleConvert}>
                <div className="col-4">
                  <label className="form-label small mb-1">Valor</label>
                  <input
                    type="number"
                    min="0"
                    step="any"
                    className="form-control form-control-sm"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    required
                  />
                </div>
                <div className="col-3">
                  <label className="form-label small mb-1">De</label>
                  <select className="form-select form-select-sm" value={from} onChange={(e) => setFrom(e.target.value)}>
                    {['BRL', 'USD', 'EUR', 'BTC'].map((c) => (
                      <option key={c}>{c}</option>
                    ))}
                  </select>
                </div>
                <div className="col-3">
                  <label className="form-label small mb-1">Para</label>
                  <select className="form-select form-select-sm" value={to} onChange={(e) => setTo(e.target.value)}>
                    {['BRL', 'USD', 'EUR', 'BTC'].map((c) => (
                      <option key={c}>{c}</option>
                    ))}
                  </select>
                </div>
                <div className="col-2">
                  <button className="btn btn-sm btn-success w-100">OK</button>
                </div>
              </form>
              {converted && (
                <div className="mt-2 fw-semibold">
                  {converted.amount} {converted.from} ={' '}
                  {converted.result.toLocaleString('pt-BR', { maximumFractionDigits: 6 })} {converted.to}
                </div>
              )}
              {convertError && <div className="text-danger small mt-2">{convertError}</div>}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
