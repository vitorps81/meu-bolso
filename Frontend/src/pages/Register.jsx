import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { signUp, authErrorMessage } from '../services/auth';
import { useAuth } from '../context/AuthContext';

export default function Register() {
  const { user, loading } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '', confirm: '' });
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (!loading && user) return <Navigate to="/dashboard" replace />;

  const set = (field) => (e) => setForm({ ...form, [field]: e.target.value });

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setInfo('');

    if (form.password.length < 6) return setError('A senha deve ter pelo menos 6 caracteres.');
    if (form.password !== form.confirm) return setError('As senhas não conferem.');

    setSubmitting(true);
    try {
      const { session } = await signUp({ name: form.name.trim(), email: form.email, password: form.password });
      if (session) navigate('/dashboard');
      else setInfo('Cadastro realizado! Enviamos um e-mail de confirmação. Confirme-o e depois faça login.');
    } catch (err) {
      setError(authErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="auth-page">
      <div className="auth-card card shadow-sm">
        <div className="card-body p-4 p-md-5">
          <div className="text-center mb-4">
            <div className="auth-logo">
              <i className="bi bi-wallet2" />
            </div>
            <h1 className="h3 mt-2">Criar conta</h1>
            <p className="text-muted mb-0">É rápido e gratuito</p>
          </div>

          {error && <div className="alert alert-danger py-2">{error}</div>}
          {info && <div className="alert alert-success py-2">{info}</div>}

          <form onSubmit={handleSubmit}>
            <div className="mb-3">
              <label className="form-label">Nome</label>
              <input className="form-control" value={form.name} onChange={set('name')} required autoFocus />
            </div>
            <div className="mb-3">
              <label className="form-label">E-mail</label>
              <input type="email" className="form-control" value={form.email} onChange={set('email')} required />
            </div>
            <div className="mb-3">
              <label className="form-label">Senha</label>
              <input
                type="password"
                className="form-control"
                value={form.password}
                onChange={set('password')}
                minLength={6}
                required
              />
            </div>
            <div className="mb-4">
              <label className="form-label">Confirmar senha</label>
              <input
                type="password"
                className="form-control"
                value={form.confirm}
                onChange={set('confirm')}
                required
              />
            </div>
            <button className="btn btn-success w-100" disabled={submitting}>
              {submitting ? 'Cadastrando...' : 'Cadastrar'}
            </button>
          </form>

          <p className="text-center mt-4 mb-0">
            Já tem conta? <Link to="/login">Entrar</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
