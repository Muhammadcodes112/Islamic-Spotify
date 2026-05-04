import React, { useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { ChevronLeft, ChevronRight, User } from 'lucide-react';
import { AuthContext } from '../context/AuthContext';

export default function TopBar({ onOpenAuth }) {
  const navigate = useNavigate();
  const { user, logout } = useContext(AuthContext);

  return (
    <header className="top-bar">
      <div className="top-bar-nav">
        <button type="button" className="top-bar-round" onClick={() => navigate(-1)} aria-label="Go back">
          <ChevronLeft size={22} />
        </button>
        <button type="button" className="top-bar-round" onClick={() => navigate(1)} aria-label="Go forward">
          <ChevronRight size={22} />
        </button>
      </div>
      <div className="top-bar-actions">
        {user ? (
          <div className="user-menu">
            <button type="button" className="user-pill" onClick={() => {}} aria-haspopup="true">
              <span className="user-avatar">
                <User size={18} />
              </span>
              <span className="user-name">{user.name}</span>
            </button>
            <button type="button" className="text-link-btn" onClick={logout}>
              Log out
            </button>
          </div>
        ) : (
          <>
            <button type="button" className="signup-header" onClick={() => onOpenAuth('signup')}>
              Sign up
            </button>
            <button type="button" className="login-header" onClick={() => onOpenAuth('login')}>
              Log in
            </button>
          </>
        )}
      </div>
    </header>
  );
}
