import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { updateName, updatePassword, signOut, authErrorMessage } from '../services/auth';

export default function Profile() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [name, setName] = useState(user?.user_metadata?.name || '');
  const [nameMsg, setNameMsg] = useState(null);

  const [passwords, setPasswords] = useState({ password: '', confirm: '' });
  const [passMsg, setPassMsg] = useState(null);

  async function handleName(e) {
    e.preventDefault();
    setNameMsg(null);
    try {
      await updateName(name.trim());
      setNameMsg({ type: 'success', text: 'Nome atualizado!' });
    } catch (err) {
      setNameMsg({ type: 'danger', text: authErrorMessage(err) });
    }
  }

  async function handlePassword(e) {
    e.preventDefault();
    setPassMsg(null);
    if (passwords.password.length < 6) {
      return setPassMsg({ type: 'danger', text: 'A senha deve ter pelo menos 6 caracteres.' });
    }
    if (passwords.password !== passwords.confirm) {
      return setPassMsg({ type: 'danger', text: 'As senhas não conferem.' });
    }
    try {
      await updatePassword(passwords.password);
      setPasswords({ password: '', confirm: '' });
      setPassMsg({ type: 'success', text: 'Senha alterada com sucesso!' });
    } catch (err) {
      setPassMsg({ type: 'danger', text: authErrorMessage(err) });
    }
  }

  async function handleLogout() {
    await signOut();
    navigate('/login');
  }

  const memberSince = user?.created_at ? new Date(user.created_at).toLocaleDateString('pt-BR') : '';

  return (
    <>
      <h1 className="page-title">Perfil</h1>

      <div className="row g-3">
        <div className="col-12 col-lg-6">
          <div className="card h-100">
            <div className="card-body">
              <h2 className="h6 card-title">Dados da conta</h2>
              <form onSubmit={handleName}>
                <div className="mb-3">
                  <label className="form-label">E-mail</label>
                  <input className="form-control" value={user?.email || ''} disabled />
                </div>
                <div className="mb-3">
                  <label className="form-label">Nome</label>
                  <input className="form-control" value={name} onChange={(e) => setName(e.target.value)} required />
                </div>
                {nameMsg && <div className={`alert alert-${nameMsg.type} py-2`}>{nameMsg.text}</div>}
                <div className="d-flex justify-content-between align-items-center">
                  <button className="btn btn-success">Salvar nome</button>
                  {memberSince && <small className="text-muted">Membro desde {memberSince}</small>}
                </div>
              </form>
            </div>
          </div>
        </div>

        <div className="col-12 col-lg-6">
          <div className="card h-100">
            <div className="card-body">
              <h2 className="h6 card-title">Alterar senha</h2>
              <form onSubmit={handlePassword}>
                <div className="mb-3">
                  <label className="form-label">Nova senha</label>
                  <input
                    type="password"
                    className="form-control"
                    value={passwords.password}
                    onChange={(e) => setPasswords({ ...passwords, password: e.target.value })}
                    required
                  />
                </div>
                <div className="mb-3">
                  <label className="form-label">Confirmar nova senha</label>
                  <input
                    type="password"
                    className="form-control"
                    value={passwords.confirm}
                    onChange={(e) => setPasswords({ ...passwords, confirm: e.target.value })}
                    required
                  />
                </div>
                {passMsg && <div className={`alert alert-${passMsg.type} py-2`}>{passMsg.text}</div>}
                <button className="btn btn-success">Alterar senha</button>
              </form>
            </div>
          </div>
        </div>

        <div className="col-12">
          <button className="btn btn-outline-danger" onClick={handleLogout}>
            <i className="bi bi-box-arrow-left" /> Sair da conta
          </button>
        </div>
      </div>
    </>
  );
}
