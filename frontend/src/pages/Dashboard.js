import React, { useEffect, useState } from 'react';
import { getDashboard } from '../services/api';

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    getDashboard()
      .then(r => setStats(r.data))
      .catch(() => setError('Failed to load dashboard'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="loading">Loading…</div>;
  if (error) return <div className="alert alert-error">{error}</div>;

  const statCards = [
    { label: 'Total Products', value: stats.total_products, icon: '⬒', cls: 'accent-purple' },
    { label: 'Total Customers', value: stats.total_customers, icon: '◉', cls: 'accent-pink' },
    { label: 'Total Orders', value: stats.total_orders, icon: '⬕', cls: 'accent-green' },
    { label: 'Low Stock Items', value: stats.low_stock_products.length, icon: '⚠', cls: 'accent-orange' },
  ];

  return (
    <>
      <div className="page-header">
        <div className="page-title">Dashboard</div>
        <div className="page-subtitle">Inventory & order overview</div>
      </div>
      <div className="page-body">
        <div className="stat-grid">
          {statCards.map(c => (
            <div key={c.label} className={`stat-card ${c.cls}`}>
              <div className="stat-icon">{c.icon}</div>
              <div className="stat-label">{c.label}</div>
              <div className="stat-value">{c.value}</div>
            </div>
          ))}
        </div>

        <div className="dashboard-grid">
          <div className="card">
            <div className="section-title">Low Stock Products</div>
            {stats.low_stock_products.length === 0 ? (
              <div style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>All products well stocked ✓</div>
            ) : (
              <div className="low-stock-list">
                {stats.low_stock_products.map(p => (
                  <div key={p.id} className="low-stock-item">
                    <div>
                      <div className="low-stock-name">{p.name}</div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{p.sku}</div>
                    </div>
                    <div className="low-stock-qty">{p.quantity} left</div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="card">
            <div className="section-title">Quick Stats</div>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <tbody className="detail-table">
                <tr>
                  <td style={{ padding: '10px 0', borderBottom: '1px solid var(--border)', color: 'var(--text-muted)', fontSize: '0.8rem', fontFamily: 'var(--font-mono)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Products</td>
                  <td style={{ padding: '10px 0', borderBottom: '1px solid var(--border)', fontFamily: 'var(--font-mono)', color: 'var(--accent)' }}>{stats.total_products}</td>
                </tr>
                <tr>
                  <td style={{ padding: '10px 0', borderBottom: '1px solid var(--border)', color: 'var(--text-muted)', fontSize: '0.8rem', fontFamily: 'var(--font-mono)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Customers</td>
                  <td style={{ padding: '10px 0', borderBottom: '1px solid var(--border)', fontFamily: 'var(--font-mono)', color: 'var(--accent)' }}>{stats.total_customers}</td>
                </tr>
                <tr>
                  <td style={{ padding: '10px 0', color: 'var(--text-muted)', fontSize: '0.8rem', fontFamily: 'var(--font-mono)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Orders</td>
                  <td style={{ padding: '10px 0', fontFamily: 'var(--font-mono)', color: 'var(--accent)' }}>{stats.total_orders}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </>
  );
}
