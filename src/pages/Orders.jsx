import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { 
  PackageCheck, 
  Clock, 
  MapPin, 
  ArrowRight, 
  Repeat, 
  Sparkles, 
  CheckCircle2, 
  ShoppingBag,
  ExternalLink
} from 'lucide-react';
import { useCart } from '../context/CartContext';

export default function Orders() {
  const navigate = useNavigate();
  const { orders, addToCart, setIsCartDrawerOpen } = useCart();

  const handleReorder = (order) => {
    order.items.forEach((item) => {
      addToCart(item.product, item.quantity, item.options, item.unitPrice);
    });
    setIsCartDrawerOpen(true);
  };

  return (
    <div className="orders-page">
      <div className="container">
        
        {/* Header */}
        <div className="orders-header-row">
          <div>
            <div className="section-eyebrow">
              <PackageCheck size={14} color="#FF5722" />
              <span>Simulated Order History</span>
            </div>
            <h1 className="page-main-heading">
              Your Demo Orders ({orders.length})
            </h1>
            <p className="page-sub-heading">
              Track active beverage shipments or 1-click reorder your past favorites.
            </p>
          </div>

          <Link to="/explore" className="btn btn-primary btn-sm hide-on-mobile">
            <span>Order New Drinks</span>
            <ArrowRight size={14} />
          </Link>
        </div>

        {orders.length === 0 ? (
          <div className="empty-cart-card">
            <div style={{ fontSize: '3rem', marginBottom: '12px' }}>📦</div>
            <h2>No orders yet</h2>
            <p>
              When you place demo orders, they will appear here with live simulated stage tracking.
            </p>
            <Link to="/explore" className="btn btn-primary">
              Order Your First Drink
            </Link>
          </div>
        ) : (
          <div className="orders-list">
            {orders.map((order) => {
              const stageIdx = order.currentStageIndex ?? (order.status === 'Delivered' ? 4 : 0);
              const isDelivered = stageIdx === 4;

              return (
                <div key={order.id} className="order-history-card">
                  
                  {/* Top Bar */}
                  <div className="order-history-top">
                    <div className="order-history-id-col">
                      <span className="order-tag">Mock Order</span>
                      <h3 className="order-number">#{order.id}</h3>
                      <span className="order-date">
                        {new Date(order.createdAt).toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' })} at {' '}
                        {new Date(order.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>

                    <div className="order-history-status-col">
                      <span className={`status-pill status-stage-${stageIdx}`}>
                        <span className="status-dot"></span>
                        {order.status || 'Order Confirmed'}
                      </span>
                      <span className="order-total-pill">Total: ₹{order.total}</span>
                    </div>
                  </div>

                  {/* Middle: Items summary */}
                  <div className="order-history-items-row">
                    <div className="order-history-thumbs">
                      {order.items.slice(0, 4).map((it, idx) => (
                        <div key={idx} className="order-thumb-wrapper" title={`${it.quantity}x ${it.product.name}`}>
                          <img src={it.product.image} alt={it.product.name} className="order-mini-thumb" />
                          <span className="order-thumb-qty">{it.quantity}</span>
                        </div>
                      ))}
                      {order.items.length > 4 && (
                        <div className="order-thumb-more">+{order.items.length - 4}</div>
                      )}
                    </div>

                    <div className="order-history-details-col">
                      <div className="order-items-text-summary">
                        {order.items.map((i) => `${i.quantity}x ${i.product.name}`).join(', ')}
                      </div>
                      <div className="order-dest-text">
                        <MapPin size={13} color="#64748B" style={{ display: 'inline', marginRight: '4px' }} />
                        {order.deliveryAddress}
                      </div>
                    </div>
                  </div>

                  {/* Bottom Actions */}
                  <div className="order-history-actions">
                    <button 
                      className="btn btn-primary btn-sm"
                      onClick={() => navigate(`/order-tracking?orderId=${order.id}`)}
                      id={`track-order-${order.id}`}
                    >
                      <Clock size={14} />
                      <span>{isDelivered ? 'View Receipt & Tracking' : 'Track Live Stage'}</span>
                      <ArrowRight size={14} />
                    </button>

                    <button 
                      className="btn btn-secondary btn-sm"
                      onClick={() => handleReorder(order)}
                    >
                      <Repeat size={14} />
                      <span>Reorder Drinks</span>
                    </button>
                  </div>

                </div>
              );
            })}
          </div>
        )}

      </div>
    </div>
  );
}
