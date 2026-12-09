import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Header({ onToggleSidebar }) {
  const { user } = useAuth();
  const name = user?.user_metadata?.name || user?.email;

  return (
    <header className="app-header">
      <button className="btn btn-light d-lg-none" onClick={onToggleSidebar} aria-label="Abrir menu">
        <i className="bi bi-list fs-5" />
      </button>
      <div className="ms-auto">
        <Link to="/perfil" className="user-chip text-decoration-none">
          <span className="avatar">{(name || '?').charAt(0).toUpperCase()}</span>
          <span className="d-none d-sm-inline text-dark">{name}</span>
        </Link>
      </div>
    </header>
  );
}
