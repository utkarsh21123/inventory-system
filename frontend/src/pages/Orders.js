import React, { useEffect, useState } from 'react';
import { getOrders, getOrder, createOrder, deleteOrder, getProducts, getCustomers } from '../services/api';

export default function Orders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(false);
  const [detailModal, setDetailModal] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [customers, setCustomers] = useState([]);
  const [products, setProducts] = useState([]);
  const [customerId, setCustomerId] = useState('');
  const [items, setItems] = useState([{ product_id: '', quantity: 1 }]);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const load = () => {
    setLoading(true);
    getOrders().then(r => setOrders(r.data)).finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
    getCustomers().then(r => setCustomers(r.data));
    getProducts().then(r => setProducts(r.data));
  }, []);

  const openAdd = () => {
    setCustomerId('');
    setItems([{ product_id: '', quantity: 1 }]);
    setError('');
    setModal(true);
  };

  const openDetail = async (id) => {
    try {
      const r = await getOrder(id);
      setSelectedOrder(r.data);
      setDetailModal(true);
    } catch {
      setError('Failed to load order details.');
    }
  };

  const addItem = () => setItems([...items, { product_id: '', quantity: 1 }]);
  const removeItem = (i) => setItems(items.filter((_, idx) => idx !== i));
  const updateItem = (i, field, value) => {
    const next = [...items];
    next[i] = { ...next[i], [field]: value };
    setItems(next);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(''); setSubmitting(true);
    try {
      const payload = {
        customer_id: parseInt(customerId),
        items: items.map(it => ({ product_id: parseInt(it.product_id), quantity: parseInt(it.quantity) }))
      };
      await createOrder(payload);
      setSuccess('Order created.');
      setModal(false);
      load();
      getProducts().then(r => setProducts(r.data));
    } catch (err) {
      setError(err.response?.data?.detail || 'Something went wrong.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Cancel this order? Stock will be restored.')) return;
    try {
      await deleteOrder(id);
      setSuccess('Order cancelled.');
      load();
    } catch (err) {
      setError(err.response?.data?.detail || 'Delete failed.');
    }
  };

  return (
    <>
      <div className="page-header">
        <div className="page-title">Orders</div>
        <div className="page-subtitle">Manage customer orders</div>
      </div>
      <div className="page-body">
        {error && <div className="alert alert-error">⚠ {error}</div>}
        {success && <div className="alert alert-success">✓ {success}</div>}
        <div className="toolbar">
          <span style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>{orders.length} orders</span>
          <button className="btn btn-primary" onClick={openAdd}>+ New Order</button>
        </div>
        {loading ? (
          <div className="loading">Loading…</div>
        ) : orders.length === 0 ? (
          <div className="empty-state"><div className="empty-state-icon">⬕</div><div className="empty-state-text">No orders yet</div></div>
        ) : (
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>#</th>
                  <th>Customer</th>
                  <th>Items</th>
                  <th>Total</th>
                  <th>Status</th>
                  <th>Date</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {orders.map(o => (
                  <tr key={o.id}>
                    <td style={{ fontFamily: 'var(--font-mono)', color: 'var(--text-muted)', fontSize: '0.8rem' }}>#{o.id}</td>
                    <td>{o.customer?.full_name || `Customer #${o.customer_id}`}</td>
                    <td style={{ color: 'var(--text-muted)' }}>{o.items?.length || 0} item(s)</td>
                    <td><span className="price">${o.total_amount.toFixed(2)}</span></td>
                    <td><span className="order-status">{o.status}</span></td>
                    <td style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>{new Date(o.created_at).toLocaleDateString()}</td>
                    <td style={{ display: 'flex', gap: '8px' }}>
                      <button className="btn btn-ghost btn-sm" onClick={() => openDetail(o.id)}>View</button>
                      <button className="btn btn-danger" onClick={() => handleDelete(o.id)}>Cancel</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Create Order Modal */}
      {modal && (
        <div className="modal-backdrop" onClick={e => e.target === e.currentTarget && setModal(false)}>
          <div className="modal" style={{ maxWidth: '560px' }}>
            <div className="modal-title">New Order</div>
            {error && <div className="alert alert-error">{error}</div>}
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label>Customer</label>
                <select required value={customerId} onChange={e => setCustomerId(e.target.value)}>
                  <option value="">Select customer…</option>
                  {customers.map(c => (
                    <option key={c.id} value={c.id}>{c.full_name} — {c.email}</option>
                  ))}
                </select>
              </div>

              <div style={{ marginBottom: '8px' }}>
                <label style={{ display: 'block', marginBottom: '10px' }}>Order Items</label>
                {items.map((item, i) => (
                  <div key={i} className="order-item-row">
                    <select required value={item.product_id} onChange={e => updateItem(i, 'product_id', e.target.value)}>
                      <option value="">Select product…</option>
                      {products.map(p => (
                        <option key={p.id} value={p.id}>{p.name} (${p.price} — {p.quantity} in stock)</option>
                      ))}
                    </select>
                    <input
                      type="number" min="1" required
                      value={item.quantity}
                      onChange={e => updateItem(i, 'quantity', e.target.value)}
                      placeholder="Qty"
                    />
                    {items.length > 1 && (
                      <button type="button" className="remove-item-btn" onClick={() => removeItem(i)}>×</button>
                    )}
                  </div>
                ))}
                <button type="button" className="add-item-btn" onClick={addItem}>+ Add another item</button>
              </div>

              <div className="form-actions">
                <button type="button" className="btn btn-ghost" onClick={() => setModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary" disabled={submitting}>{submitting ? 'Placing…' : 'Place Order'}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Order Detail Modal */}
      {detailModal && selectedOrder && (
        <div className="modal-backdrop" onClick={e => e.target === e.currentTarget && setDetailModal(false)}>
          <div className="modal" style={{ maxWidth: '520px' }}>
            <div className="modal-title">Order #{selectedOrder.id}</div>
            <table style={{ width: '100%', borderCollapse: 'collapse', marginBottom: '20px' }}>
              <tbody>
                {[
                  ['Customer', selectedOrder.customer?.full_name || `#${selectedOrder.customer_id}`],
                  ['Status', selectedOrder.status],
                  ['Date', new Date(selectedOrder.created_at).toLocaleString()],
                  ['Total', `$${selectedOrder.total_amount.toFixed(2)}`],
                ].map(([k, v]) => (
                  <tr key={k}>
                    <td style={{ padding: '8px 0', borderBottom: '1px solid var(--border)', color: 'var(--text-muted)', fontSize: '0.8rem', fontFamily: 'var(--font-mono)', textTransform: 'uppercase', letterSpacing: '0.5px', width: '120px' }}>{k}</td>
                    <td style={{ padding: '8px 0', borderBottom: '1px solid var(--border)', fontSize: '0.875rem' }}>{v}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <div className="section-title">Items</div>
            <div className="table-wrapper">
              <table>
                <thead>
                  <tr><th>Product</th><th>Qty</th><th>Unit Price</th><th>Subtotal</th></tr>
                </thead>
                <tbody>
                  {selectedOrder.items.map(item => (
                    <tr key={item.id}>
                      <td>{item.product?.name || `Product #${item.product_id}`}</td>
                      <td>{item.quantity}</td>
                      <td><span className="price">${item.unit_price.toFixed(2)}</span></td>
                      <td><span className="price">${(item.quantity * item.unit_price).toFixed(2)}</span></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="form-actions" style={{ marginTop: '20px' }}>
              <button className="btn btn-ghost" onClick={() => setDetailModal(false)}>Close</button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
