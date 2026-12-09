import { NavLink, useNavigate } from 'react-router-dom';
import { signOut } from '../services/auth';

const links = [
  { to: '/dashboard', icon: 'bi-speedometer2', label: 'Dashboard' },
  { to: '/lancamentos', icon: 'bi-arrow-left-right', label: 'Lançamentos' },
  { to: '/perfil', icon: 'bi-person-circle', label: 'Perfil' },
];

export default function Sidebar({ open, onClose }) {
  const navigate = useNavigate();

  async function handleLogout() {
    await signOut();
    navigate('/login');
  }

  return (
    <aside className={`sidebar ${open ? 'open' : ''}`}>
      <div className="sidebar-brand">
        <i className="bi bi-wallet2" /> MeuBolso
        <button className="btn-close btn-close-white d-lg-none ms-auto" onClick={onClose} aria-label="Fechar" />
      </div>

      <nav className="nav flex-column gap-1 flex-grow-1">
        {links.map((l) => (
          <NavLink key={l.to} to={l.to} className="sidebar-link">
            <i className={`bi ${l.icon}`} /> {l.label}
          </NavLink>
        ))}
      </nav>

      <button className="sidebar-link border-0 bg-transparent text-start" onClick={handleLogout}>
        <i className="bi bi-box-arrow-left" /> Sair
      </button>
    </aside>
  );
}
