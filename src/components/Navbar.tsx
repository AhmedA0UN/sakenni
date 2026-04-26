import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { auth } from '../firebase/config';
import { Home, Users, User, LogOut } from 'lucide-react';

const Navbar: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await auth.signOut();
    navigate('/');
  };

  return (
    <nav style={{ borderBottom: '1px solid var(--border)', padding: '1rem 0', marginBottom: '2rem' }}>
      <div className="container flex justify-between items-center">
        <Link to="/" className="flex items-center gap-2" style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--accent)' }}>
          <Home size={28} />
          <span>Sakani</span>
        </Link>
        
        <div className="flex gap-4 items-center">
          {user ? (
            <>
              <Link to="/feed" className="flex items-center gap-2 btn-outline" style={{ padding: '0.5rem 1rem' }}>
                <Users size={18} /> Feed
              </Link>
              <Link to="/profile" className="flex items-center gap-2 btn-outline" style={{ padding: '0.5rem 1rem' }}>
                <User size={18} /> Profile
              </Link>
              <button onClick={handleLogout} className="flex items-center gap-2 text-muted" style={{ background: 'none' }}>
                <LogOut size={18} />
              </button>
            </>
          ) : (
            <Link to="/auth" className="btn-primary">Login</Link>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
