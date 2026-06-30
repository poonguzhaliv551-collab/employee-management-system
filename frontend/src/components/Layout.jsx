import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, X, LayoutDashboard, Users, Network, Briefcase, LogOut } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const Layout = ({ children }) => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const location = useLocation();
  const { user, logout } = useAuth();

  const toggleSidebar = () => {
    setIsSidebarOpen(!isSidebarOpen);
  };

  const isActive = (path) => {
    if (path === '/') {
      return location.pathname === '/';
    }
    return location.pathname.startsWith(path);
  };

  const menuItems = [
    { path: '/', label: 'Dashboard', icon: <LayoutDashboard size={20} /> },
    { path: '/employees', label: 'Employees', icon: <Users size={20} /> },
    { path: '/departments', label: 'Departments', icon: <Network size={20} /> },
  ];

  return (
    <div className="app-layout">
      {/* Sidebar Overlay for Mobile */}
      {isSidebarOpen && (
        <div 
          className="modal-overlay" 
          style={{ zIndex: 99, background: 'rgba(15, 23, 42, 0.3)' }} 
          onClick={toggleSidebar}
        />
      )}

      {/* Sidebar Navigation */}
      <aside className={`sidebar ${isSidebarOpen ? 'open' : ''}`}>
        <div className="sidebar-brand">
          <div className="sidebar-logo">E</div>
          <span className="sidebar-title">EMS Core</span>
        </div>
        <ul className="sidebar-menu">
          {menuItems.map((item) => (
            <li key={item.path}>
              <Link
                to={item.path}
                className={`sidebar-link ${isActive(item.path) ? 'active' : ''}`}
                onClick={() => setIsSidebarOpen(false)}
              >
                {item.icon}
                <span>{item.label}</span>
              </Link>
            </li>
          ))}

          {/* Log Out Button at the bottom of the menu */}
          <li style={{ marginTop: 'auto' }}>
            <button
              onClick={() => {
                logout();
                setIsSidebarOpen(false);
              }}
              className="sidebar-link logout-btn-hover"
              style={{
                width: '100%',
                background: 'none',
                border: 'none',
                cursor: 'pointer',
                textAlign: 'left',
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
                padding: '12px 16px',
                color: 'var(--text-sidebar)',
                fontFamily: 'inherit',
                fontSize: 'inherit',
                borderRadius: 'var(--radius-md)',
                transition: 'all var(--transition-fast)'
              }}
            >
              <LogOut size={20} />
              <span>Log Out</span>
            </button>
          </li>
        </ul>
        <div className="sidebar-footer">
          <p>© 2026 EMS Project</p>
          <p>MERN Stack App</p>
        </div>
      </aside>

      {/* Main Wrapper */}
      <div className="main-wrapper">
        {/* Header */}
        <header className="app-header">
          <div className="header-title-area">
            <button className="mobile-toggle" onClick={toggleSidebar}>
              {isSidebarOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
            <h2 style={{ fontSize: '18px', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Briefcase size={20} className="text-primary" />
              Employee Workspace
            </h2>
          </div>

          <div className="header-user">
            <div className="user-info">
              <span className="user-name">{user?.username || 'Guest'}</span>
              <span className="user-role" style={{ textTransform: 'capitalize' }}>
                {user?.role || 'User'}
              </span>
            </div>
            <div className="user-avatar">
              {(user?.username || 'G').charAt(0).toUpperCase()}
            </div>
          </div>
        </header>

        {/* Content Body */}
        <main className="content-body">
          {children}
        </main>
      </div>

      <style>{`
        .logout-btn-hover:hover {
          background-color: rgba(239, 68, 68, 0.1) !important;
          color: #f87171 !important;
        }
      `}</style>
    </div>
  );
};

export default Layout;
