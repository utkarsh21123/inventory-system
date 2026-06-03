import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';

const navItems = [
  { path: '/', label: 'Dashboard', icon: '⬡' },
  { path: '/products', label: 'Products', icon: '⬒' },
  { path: '/customers', label: 'Customers', icon: '◉' },
  { path: '/orders', label: 'Orders', icon: '⬕' },
];

export default function Sidebar() {
  const navigate = useNavigate();
  const location = useLocation();
  const [open, setOpen] = useState(false);

  return (
    <>
      <button className="menu-toggle" onClick={() => setOpen(!open)}>☰</button>
      {open && (
        <div
          style={{ position: 'fixed', inset: 0, zIndex: 99 }}
          onClick={() => setOpen(false)}
        />
      )}
      <nav className={`sidebar ${open ? 'open' : ''}`}>
        <div className="sidebar-logo">
          <div className="logo-text">INVNTRY<span className="logo-dot" /></div>
        </div>
        <div className="nav-menu">
          {navItems.map(item => (
            <button
              key={item.path}
              className={`nav-item ${location.pathname === item.path ? 'active' : ''}`}
              onClick={() => { navigate(item.path); setOpen(false); }}
            >
              <span className="nav-icon">{item.icon}</span>
              {item.label}
            </button>
          ))}
        </div>
        <div className="sidebar-footer">v1.0.0</div>
      </nav>
    </>
  );
}
