
import React, { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  Menu,
  X,
  BookOpen,
  LayoutDashboard,
  LogOut,
  UserCircle
} from 'lucide-react';

import { useAuth } from '../context/AuthContext';
import './Navbar.css';

export default function Navbar() {
  const { user, isAuthenticated, loading, logout } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const navigate = useNavigate();

  const dashboardPath = () => {
    if (user?.role === 'admin') return '/dashboard/admin';
    if (user?.role === 'instructor') return '/dashboard/instructor';
    return '/dashboard/student';
  };

  const closeMenu = () => setMenuOpen(false);

  const handleLogout = () => {
    closeMenu();
    logout();
  };

  const navClass = ({ isActive }) =>
    `navbar-link${isActive ? ' active' : ''}`;

  return (
    <header className="learnhub-navbar">
      <div className="navbar-container">
        <Link to="/" className="navbar-brand" onClick={closeMenu}>
          <span className="navbar-brand-icon">
            <BookOpen size={23} />
          </span>
          <span>
            <strong>LearnHub</strong>
            <small>Learn. Grow. Succeed.</small>
          </span>
        </Link>

        <button
          type="button"
          className="navbar-menu-toggle"
          aria-label={menuOpen ? 'Close menu' : 'Open menu'}
          onClick={() => setMenuOpen(!menuOpen)}
        >
          {menuOpen ? <X size={24} /> : <Menu size={24} />}
        </button>

        <nav className={`navbar-navigation ${menuOpen ? 'open' : ''}`}>
          <NavLink to="/" end className={navClass} onClick={closeMenu}>
            Home
          </NavLink>

          <NavLink to="/courses" className={navClass} onClick={closeMenu}>
            Courses
          </NavLink>

          <NavLink to="/about" className={navClass} onClick={closeMenu}>
            About
          </NavLink>

          {!loading && (
            <>
              {isAuthenticated ? (
                <>
                  <NavLink
                    to={dashboardPath()}
                    className={navClass}
                    onClick={closeMenu}
                  >
                    <LayoutDashboard size={17} />
                    Dashboard
                  </NavLink>

                  <div className="navbar-user">
                    <UserCircle size={19} />
                    <span>{user?.name || 'My Account'}</span>
                  </div>

                  <button
                    type="button"
                    className="navbar-logout"
                    onClick={handleLogout}
                  >
                    <LogOut size={17} />
                    Logout
                  </button>
                </>
              ) : (
                <div className="navbar-auth-actions">
                  <Link
                    to="/login"
                    className="navbar-login"
                    onClick={closeMenu}
                  >
                    Login
                  </Link>

                  <Link
                    to="/register"
                    className="navbar-register"
                    onClick={closeMenu}
                  >
                    Get Started
                  </Link>
                </div>
              )}
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
