import React, { useState, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { 
  CheckCircle2, 
  Clock, 
  MapPin, 
  Phone, 
  Bike, 
  ChefHat, 
  ShoppingBag, 
  Package, 
  Sparkles, 
  FastForward,
  Play,
  Pause,
  HelpCircle,
  ThermometerSnowflake,
  ThermometerSun
} from 'lucide-react';
import { useCart } from '../context/CartContext';
import { usePopup } from '../hooks/usePopup';
import { formatOptions, getLineTotal, isHot } from '../utils/cartItems';

const STAGES = [
  {
    key: 'Order Confirmed',
    title: 'Order Confirmed',
    description: 'Partner café accepted your beverage order and assigned a barista.',
    icon: CheckCircle2,
    etaText: 'Estimated: ~18 mins'
  },
  {
    key: 'Preparing',
    title: 'Brewing & Crafting',
    description: 'Fresh ingredients being blended, pulled & sealed in spill-proof pods.',
    icon: ChefHat,
    etaText: 'Estimated: ~14 mins'
  },
  {
    key: 'Picked Up',
    title: 'Picked Up in Insulated Bag',
    description: 'Rider loaded your order into a temperature-controlled pod carrier.',
    icon: Package,
    etaText: 'Estimated: ~10 mins'
  },
  {
    key: 'On the Way',
    title: 'Rider On the Way',
    description: 'E-bike courier is navigating campus gates towards your building.',
    icon: Bike,
    etaText: 'Estimated: ~4 mins'
  },
  {
    key: 'Delivered',
    title: 'Delivered — Enjoy Your Craving!',
    description: 'Handed over fresh and sealed. Take your first sip!',
    icon: Sparkles,
    etaText: 'Delivered just now'
  }
];

export default function OrderTracking() {
  const [searchParams] = useSearchParams();
  const { orders, advanceOrderStage } = useCart();
  const orderId = searchParams.get('orderId');

  // Without an order ID in the link, show the most recent order
  const activeOrder = orderId ? orders.find((o) => o.id === orderId) : orders[0];

  const [isAutoSimulating, setIsAutoSimulating] = useState(false);
  const [showSupportModal, setShowSupportModal] = useState(false);

  const supportPopupRef = usePopup(showSupportModal, () => setShowSupportModal(false));

  // Auto progression effect if enabled
  useEffect(() => {
    let timer;
    if (isAutoSimulating && activeOrder && (activeOrder.currentStageIndex ?? 0) < 4) {
      timer = setTimeout(() => {
        advanceOrderStage(activeOrder.id);
      }, 4000);
    } else if (isAutoSimulating && activeOrder && (activeOrder.currentStageIndex ?? 0) >= 4) {
      timer = setTimeout(() => {
        setIsAutoSimulating(false);
      }, 0);
    }
    return () => clearTimeout(timer);
  }, [isAutoSimulating, activeOrder, advanceOrderStage]);

  if (!activeOrder) {
    return (
      <div className="container" style={{ padding: '80px 16px', textAlign: 'center' }}>
        <div className="empty-cart-card" style={{ maxWidth: '480px', margin: '0 auto' }}>
          <div style={{ marginBottom: '12px' }}>
            <Package size={48} color="#FF5722" aria-hidden="true" />
          </div>
          <h2>{orderId ? 'Order Not Found' : 'No Active Orders Found'}</h2>
          <p style={{ color: '#64748B', marginBottom: '20px' }}>
            {orderId
              ? `We couldn't find order #${orderId} in this browser. Check the order number or see all your orders.`
              : "You haven't placed any demo orders yet. Place one through our demo checkout to test live tracking!"}
          </p>
          <Link to={orderId ? '/orders' : '/explore'} className="btn btn-primary">
            {orderId ? 'View My Orders' : 'Browse Drinks & Place Demo Order'}
          </Link>
        </div>
      </div>
    );
  }

  const currentStage = activeOrder.currentStageIndex ?? 0;
  const isDelivered = currentStage === 4;
  const hasHot = activeOrder.items.some((item) => isHot(item.product));
  const hasCold = activeOrder.items.some((item) => !isHot(item.product));

  return (
    <div className="order-tracking-page">
      <div className="container">
        
        {/* Header with Order ID & Status */}
        <div className="tracking-top-card">
          <div className="tracking-header-left">
            <span className="prototype-badge" style={{ background: '#EEF2FF', color: '#4F46E5', borderColor: '#C7D2FE' }}>
              Simulated Real-Time Tracking
            </span>
            <h1 className="tracking-order-id">
              Order #{activeOrder.id}
            </h1>
            <p className="tracking-order-meta">
              Placed {new Date(activeOrder.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} • 
              Payment: {activeOrder.paymentMethod}
            </p>
          </div>

          <div className="tracking-header-right">
            <div className={`status-pill status-stage-${currentStage}`}>
              <span className="status-dot"></span>
              <span>{STAGES[currentStage].title}</span>
            </div>

            {/* Evaluator Interactive Fast-Forward Tools */}
            <div className="evaluator-tracker-controls">
              <span className="evaluator-ctrl-label hide-on-mobile">Evaluator Simulator:</span>
              <button 
                className="btn btn-secondary btn-sm"
                onClick={() => advanceOrderStage(activeOrder.id)}
                disabled={isDelivered}
                id="fast-forward-btn"
                title="Click to instantly advance to the next delivery stage"
              >
                <FastForward size={14} color="#FF5722" />
                <span>{isDelivered ? 'Fully Delivered' : 'Next Stage'}</span>
              </button>

              <button 
                className={`btn btn-sm ${isAutoSimulating ? 'btn-primary' : 'btn-secondary'}`}
                onClick={() => setIsAutoSimulating(!isAutoSimulating)}
                disabled={isDelivered}
              >
                {isAutoSimulating ? <Pause size={14} /> : <Play size={14} />}
                <span>{isAutoSimulating ? 'Pause Auto' : 'Auto Play (4s)'}</span>
              </button>
            </div>
          </div>
        </div>

        {/* Two-Column Grid: Timeline Tracker + Courier & Receipt Info */}
        <div className="tracking-content-grid">
          
          {/* Left Column: Visual 5-Stage Step Progress */}
          <div className="tracking-timeline-panel">
            <div className="timeline-eta-banner">
              <Clock size={20} color="#FF5722" />
              <div>
                <div style={{ fontWeight: 700, fontSize: '1rem' }}>
                  {isDelivered ? 'Drinks Delivered Successfully!' : 'Estimated Arrival: ~10–15 mins'}
                </div>
                <div style={{ fontSize: '0.8rem', color: '#475569' }}>
                  {STAGES[currentStage].etaText}
                </div>
              </div>
            </div>

            <div className="timeline-steps-list">
              {STAGES.map((stage, idx) => {
                const isPassed = idx < currentStage || isDelivered;
                const isCurrent = idx === currentStage && !isDelivered;
                const isPending = idx > currentStage;
                const IconComponent = stage.icon;

                return (
                  <div 
                    key={stage.key}
                    className={`timeline-step-item ${isPassed ? 'passed' : ''} ${isCurrent ? 'current' : ''} ${isPending ? 'pending' : ''}`}
                  >
                    {/* Circle Icon */}
                    <div className="step-node-col">
                      <div className="step-circle-icon">
                        {isPassed ? (
                          <CheckCircle2 size={18} color="#10B981" />
                        ) : (
                          <IconComponent size={18} />
                        )}
                      </div>
                      {idx < STAGES.length - 1 && <div className="step-connecting-line"></div>}
                    </div>

                    {/* Step Content */}
                    <div className="step-details-col">
                      <div className="step-title-row">
                        <h4 className="step-heading">{stage.title}</h4>
                        {isCurrent && (
                          <span className="current-pulse-badge">In Progress</span>
                        )}
                        {isPassed && (
                          <span className="step-check-text">Completed</span>
                        )}
                      </div>
                      <p className="step-description">{stage.description}</p>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Thermal Safety Pod Callout */}
            <div className="timeline-pod-guarantee">
              {hasCold
                ? <ThermometerSnowflake size={20} color="#0284C7" />
                : <ThermometerSun size={20} color="#D97706" />}
              <div>
                <div style={{ fontWeight: 600, fontSize: '0.88rem' }}>Thermal Insulation Monitored</div>
                <div style={{ fontSize: '0.8rem', color: '#475569' }}>
                  {hasCold && 'Cold drinks are monitored inside an insulated pouch below 5°C with no ice melting. '}
                  {hasHot && 'Hot drinks travel in a sealed thermal flask to stay hot.'}
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Delivery Partner & Receipt Details */}
          <div className="tracking-details-panel">
            
            {/* Delivery Partner Card */}
            <div className="courier-card">
              <h4 className="courier-heading">Delivery Courier</h4>
              <div className="courier-profile-row">
                <div className="courier-avatar">
                  <Bike size={22} color="#FF5722" aria-hidden="true" />
                </div>
                <div className="courier-info">
                  <div className="courier-name">
                    {activeOrder.deliveryPartner?.name || 'Aman Sharma'}
                  </div>
                  <div className="courier-vehicle">
                    {activeOrder.deliveryPartner?.vehicle || 'Insulated E-Scooter'}
                  </div>
                  <div className="courier-rating">
                    ★ {activeOrder.deliveryPartner?.rating || '4.9'} • 1,200+ drinks safely delivered
                  </div>
                </div>
                <button 
                  className="btn btn-secondary btn-icon courier-call-btn"
                  onClick={() => alert(`Simulated call to courier: ${activeOrder.deliveryPartner?.phone || '+91 98112 00412'}`)}
                  title="Call Courier"
                  aria-label="Call Courier"
                >
                  <Phone size={16} color="#059669" />
                </button>
              </div>

              <div className="courier-address-box">
                <div style={{ display: 'flex', gap: '8px' }}>
                  <MapPin size={16} color="#FF5722" style={{ flexShrink: 0, marginTop: '2px' }} />
                  <div>
                    <strong style={{ fontSize: '0.88rem' }}>Destination:</strong>
                    <div style={{ fontSize: '0.82rem', color: '#475569' }}>
                      {activeOrder.recipientName && <div>{activeOrder.recipientName}</div>}
                      {activeOrder.deliveryAddress}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Order Items Receipt Card */}
            <div className="order-receipt-card">
              <div className="receipt-header">
                <ShoppingBag size={16} color="#FF5722" />
                <h4 style={{ fontSize: '0.95rem', fontWeight: 700 }}>Items Ordered ({activeOrder.items?.length || 0})</h4>
              </div>

              <div className="receipt-items-list">
                {activeOrder.items?.map((item, idx) => (
                  <div key={idx} className="receipt-item-row">
                    <div className="receipt-item-left">
                      <span className="receipt-item-qty">{item.quantity}x</span>
                      <div>
                        <div className="receipt-item-name">{item.product.name}</div>
                        <div className="receipt-item-store">{item.product.store}</div>
                        {item.options && (
                          <div className="receipt-item-store">
                            {formatOptions(item.options)}
                          </div>
                        )}
                      </div>
                    </div>
                    <div className="receipt-item-price">
                      ₹{getLineTotal(item)}
                    </div>
                  </div>
                ))}
              </div>

              <hr className="receipt-divider" />

              <div className="receipt-totals-rows">
                <div className="receipt-row">
                  <span>Subtotal</span>
                  <span>₹{activeOrder.subtotal}</span>
                </div>
                <div className="receipt-row">
                  <span>Delivery Fee</span>
                  <span>{activeOrder.deliveryFee === 0 ? 'FREE' : `₹${activeOrder.deliveryFee}`}</span>
                </div>
                <div className="receipt-row">
                  <span>Packaging & Platform</span>
                  <span>₹{activeOrder.platformFee}</span>
                </div>
                {activeOrder.discount > 0 && (
                  <div className="receipt-row" style={{ color: '#047857', fontWeight: 600 }}>
                    <span>Discount</span>
                    <span>-₹{activeOrder.discount}</span>
                  </div>
                )}
                <div className="receipt-row total">
                  <span>Paid Total</span>
                  <span>₹{activeOrder.total}</span>
                </div>
              </div>

              <div style={{ marginTop: '16px', display: 'flex', gap: '8px' }}>
                <Link to="/orders" className="btn btn-secondary btn-sm" style={{ flex: 1 }}>
                  All Orders
                </Link>
                <button 
                  className="btn btn-secondary btn-sm" 
                  style={{ flex: 1 }}
                  onClick={() => setShowSupportModal(true)}
                >
                  <HelpCircle size={14} />
                  <span>Support</span>
                </button>
              </div>

            </div>

          </div>

        </div>

      </div>

      {/* Support Simulation Modal */}
      {showSupportModal && (
        <div className="modal-backdrop" onClick={() => setShowSupportModal(false)}>
          <div ref={supportPopupRef} tabIndex={-1} role="dialog" aria-modal="true" aria-label="Drink It Demo Support" className="modal-content" style={{ maxWidth: '460px' }} onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3 className="modal-title">Drink It Demo Support</h3>
              <button className="modal-close-btn" onClick={() => setShowSupportModal(false)}>×</button>
            </div>
            <div style={{ padding: '16px 0', fontSize: '0.9rem', color: '#475569', lineHeight: 1.6 }}>
              <p><strong>Frequently Asked Questions in Demo:</strong></p>
              <ul style={{ paddingLeft: '20px', marginTop: '8px' }}>
                <li><strong>Spill Guarantee:</strong> If a drink spills, Drink It issues an instant 1-click re-pour voucher.</li>
                <li><strong>Ice Retention:</strong> Tested to retain 85%+ crystalline ice for up to 35 minutes in transit.</li>
                <li><strong>Prototype Contact:</strong> student.founder@drinkit.demo</li>
              </ul>
            </div>
            <button className="btn btn-primary btn-sm full-width-btn" onClick={() => setShowSupportModal(false)}>
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
