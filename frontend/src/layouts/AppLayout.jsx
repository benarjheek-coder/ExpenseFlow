import React, { useState, useContext } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import {
  LayoutDashboard, ArrowLeftRight, Target, Wallet,
  Lightbulb, Bot, LogOut, Menu, X, ChevronLeft, TrendingUp
} from 'lucide-react';

const navItems = [
  { label: 'Dashboard', icon: LayoutDashboard, path: '/dashboard' },
  { label: 'Transactions', icon: ArrowLeftRight, path: '/transactions' },
  { label: 'Budgets', icon: Wallet, path: '/budgets' },
  { label: 'Goals', icon: Target, path: '/goals' },
  { label: 'Insights', icon: Lightbulb, path: '/insights' },
  { label: 'FlowAI', icon: Bot, path: '/ai' },
];

const Sidebar = ({ collapsed, onToggle, mobileOpen, onMobileClose }) => {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const initials = user?.name?.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2) || 'U';

  return (
    <>
      {/* Mobile overlay */}
      {mobileOpen && (
        <div className="sidebar-overlay" onClick={onMobileClose} style={{ display: 'block' }} />
      )}

      <aside className={`sidebar ${collapsed ? 'sidebar-collapsed' : ''} ${mobileOpen ? 'mobile-open' : ''}`}>
        {/* Logo */}
        <div className="sidebar-logo">
          <div className="sidebar-logo-icon">EF</div>
          {!collapsed && (
            <div style={{ flex: 1, overflow: 'hidden' }}>
              <div className="sidebar-logo-text">ExpenseFlow</div>
              <div className="sidebar-logo-sub">AI Finance</div>
            </div>
          )}
          <button
            onClick={onToggle}
            className="btn btn-ghost btn-icon"
            style={{ display: 'none', marginLeft: 'auto' }}
            id="collapse-btn"
          >
            <ChevronLeft size={16} style={{ transform: collapsed ? 'rotate(180deg)' : 'none', transition: 'transform 0.2s' }} />
          </button>
        </div>

        {/* Nav */}
        <nav className="sidebar-nav">
          {!collapsed && <div className="sidebar-section-title">Menu</div>}
          {navItems.map(({ label, icon: Icon, path }) => (
            <NavLink
              key={path}
              to={path}
              onClick={onMobileClose}
              className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
              title={collapsed ? label : undefined}
            >
              <Icon size={20} className="nav-icon" />
              {!collapsed && <span>{label}</span>}
            </NavLink>
          ))}
        </nav>

        {/* Footer */}
        <div className="sidebar-footer">
          {!collapsed && (
            <div className="user-card">
              <div className="user-avatar">{initials}</div>
              <div className="user-info">
                <div className="user-name">{user?.name}</div>
                <div className="user-email">{user?.email}</div>
              </div>
            </div>
          )}
          <button
            className="nav-item btn-ghost"
            onClick={handleLogout}
            style={{ width: '100%', color: 'var(--danger)', marginTop: 4 }}
            title={collapsed ? 'Logout' : undefined}
          >
            <LogOut size={18} className="nav-icon" />
            {!collapsed && <span>Logout</span>}
          </button>
        </div>
      </aside>
    </>
  );
};

const AppLayout = ({ children, title, subtitle, actions }) => {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div style={{ display: 'flex' }}>
      <Sidebar
        collapsed={collapsed}
        onToggle={() => setCollapsed(c => !c)}
        mobileOpen={mobileOpen}
        onMobileClose={() => setMobileOpen(false)}
      />

      <div className={`main-content ${collapsed ? 'main-content-collapsed' : ''}`} style={{ flex: 1 }}>
        {/* Top Header */}
        <header className="top-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            <button
              className="btn btn-ghost btn-icon"
              onClick={() => setMobileOpen(o => !o)}
              style={{ display: 'none' }}
              id="mobile-menu-btn"
            >
              <Menu size={20} />
            </button>
            <style>{`
              @media (max-width: 768px) { #mobile-menu-btn { display: flex !important; } }
              @media (min-width: 769px) { #collapse-btn { display: flex !important; } }
            `}</style>
            <button
              className="btn btn-ghost btn-icon"
              onClick={() => setCollapsed(c => !c)}
              id="collapse-btn"
              style={{ display: 'none' }}
            >
              <Menu size={20} />
            </button>
            <div>
              {title && <div className="page-title">{title}</div>}
              {subtitle && <div className="page-subtitle">{subtitle}</div>}
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            {actions}
          </div>
        </header>

        {/* Page Content */}
        <main className="page-content animate-fade-in">
          {children}
        </main>
      </div>
    </div>
  );
};

export default AppLayout;
