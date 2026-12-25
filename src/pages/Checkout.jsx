import React, { useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { 
  MapPin, 
  Phone, 
  User, 
  CreditCard, 
  QrCode, 
  Banknote, 
  CheckCircle2, 
  ArrowLeft, 
  ShieldCheck, 
  Clock, 
  ArrowRight,
  Info,
  CupSoda
} from 'lucide-react';
import { useCart } from '../context/CartContext';
import { formatOptions, getLineTotal } from '../utils/cartItems';
import { validateCheckout } from '../utils/checkoutForm';

export default function Checkout() {
  const navigate = useNavigate();
  const { 
    cart, 
    subtotal, 
    deliveryFee, 
    platformFee, 
    discountAmount, 
    grandTotal, 
    appliedCoupon,
    currentLocation, 
    placeDemoOrder 
  } = useCart();

  // Form states
  const [recipientName, setRecipientName] = useState('');
  const [contactNumber, setContactNumber] = useState('');
  const [roomDetails, setRoomDetails] = useState('');
  const [deliveryNote, setDeliveryNote] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('upi'); // 'upi', 'card', 'cod'

  const [errors, setErrors] = useState({});

  // Post-order success state
  const [placedOrder, setPlacedOrder] = useState(null);
  // A ref updates immediately, so repeat clicks are blocked before the next render
  const hasSubmittedRef = useRef(false);

  // If user visits /checkout with empty cart and hasn't just placed an order
  if (cart.length === 0 && !placedOrder) {
    return (
      <div className="container" style={{ padding: '80px 16px', textAlign: 'center' }}>
        <div className="empty-cart-card" style={{ maxWidth: '480px', margin: '0 auto' }}>
          <div style={{ marginBottom: '12px' }}>
            <CupSoda size={48} color="#FF5722" aria-hidden="true" />
          </div>
          <h2>No Items to Checkout</h2>
          <p style={{ color: '#64748B', marginBottom: '20px' }}>
            Your bag is empty. Please select your favorite beverage first!
          </p>
          <Link to="/explore" className="btn btn-primary">
            Explore Drinks
          </Link>
        </div>
      </div>
    );
  }

  const handlePlaceOrder = (e) => {
    e.preventDefault();
    if (hasSubmittedRef.current) return;

    const nextErrors = validateCheckout({ recipientName, contactNumber, roomDetails });
    setErrors(nextErrors);
    const firstInvalidField = Object.keys(nextErrors)[0];
    if (firstInvalidField) {
      const field = document.getElementById(firstInvalidField);
      // Safari doesn't always scroll to a field when it gets focus
      field.focus({ preventScroll: true });
      field.scrollIntoView();
      return;
    }
    hasSubmittedRef.current = true;

    const fullAddress = `${currentLocation.name}, ${roomDetails.trim()}`;
    const newOrder = placeDemoOrder({
      recipientName: recipientName.trim(),
      deliveryAddress: fullAddress,
      contactNumber: contactNumber.trim(),
      paymentMethod: 
        paymentMethod === 'upi' ? 'UPI (GPay / PhonePe / Paytm)' :
        paymentMethod === 'card' ? 'Credit / Debit Card (Demo)' : 
        'Cash on Delivery',
      specialInstructions: deliveryNote
    });

    setPlacedOrder(newOrder);
    window.scrollTo(0, 0);
  };

  // SUCCESS SCREEN
  if (placedOrder) {
    return (
      <div className="checkout-success-page">
        <div className="container">
          <div className="success-card">
            
            <div className="success-icon-badge">
              <CheckCircle2 size={54} color="#10B981" />
            </div>

            <span className="prototype-badge" style={{ background: '#ECFDF5', color: '#047857', borderColor: '#A7F3D0', marginBottom: '12px' }}>
              ✓ Prototype Demo Order Confirmed
            </span>

            <h1 className="success-title">Order Placed Successfully!</h1>
            <p className="success-subtitle">
              Your drinks are being freshly prepared at partner cafés and packed into insulated pods.
            </p>

            {/* Order ID Pill */}
            <div className="success-order-id-box">
              <span className="order-id-label">Mock Order ID:</span>
              <span className="order-id-code">#{placedOrder.id}</span>
            </div>

            {/* Quick Summary Box */}
            <div className="success-summary-box">
              <div className="summary-detail-row">
                <span className="detail-lbl">Estimated Arrival:</span>
                <span className="detail-val" style={{ color: 'var(--primary-text)', fontWeight: 700 }}>
                  <Clock size={14} color="#FF5722" style={{ display: 'inline', marginRight: '4px' }} />
                  ~{currentLocation.estimate} (~12–18 mins)
                </span>
              </div>
              <div className="summary-detail-row">
                <span className="detail-lbl">Delivery Location:</span>
                <span className="detail-val">{placedOrder.recipientName}, {placedOrder.deliveryAddress}</span>
              </div>
              <div className="summary-detail-row">
                <span className="detail-lbl">Payment Mode:</span>
                <span className="detail-val">{placedOrder.paymentMethod} (Simulated)</span>
              </div>
              <div className="summary-detail-row">
                <span className="detail-lbl">Total Amount:</span>
                <span className="detail-val" style={{ fontWeight: 700 }}>₹{placedOrder.total}</span>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="success-actions-row">
              <button 
                className="btn btn-primary btn-lg"
                onClick={() => navigate(`/order-tracking?orderId=${placedOrder.id}`)}
                id="track-order-btn"
              >
                <span>Track Demo Order Live</span>
                <ArrowRight size={18} />
              </button>

              <Link to="/explore" className="btn btn-secondary btn-lg">
                Browse More Drinks
              </Link>
            </div>

            {/* Disclaimer */}
            <div className="success-disclaimer">
              <Info size={14} color="#64748B" />
              <span>
                <strong>Academic Prototype Notice:</strong> No real delivery partner has been dispatched and no actual bank account was billed. 
                Use the Track Demo Order button above to test the interactive 5-stage order progression simulator.
              </span>
            </div>

          </div>
        </div>
      </div>
    );
  }

  // CHECKOUT FORM SCREEN
  return (
    <div className="checkout-page">
      <div className="container">
        
        {/* Back Link */}
        <div className="page-breadcrumb">
          <Link to="/cart" className="breadcrumb-back-link">
            <ArrowLeft size={16} />
            <span>Back to Cart</span>
          </Link>
        </div>

        <h1 className="page-main-heading" style={{ marginBottom: '8px' }}>
          Demo Checkout
        </h1>
        <p className="page-sub-heading" style={{ marginBottom: '28px' }}>
          Complete your delivery details and test our quick-order flow.
        </p>

        <form onSubmit={handlePlaceOrder} className="checkout-grid" noValidate>
          
          {/* Left Column: Delivery & Payment Details */}
          <div className="checkout-forms-col">
            
            {/* Step 1: Delivery Address & Hub */}
            <div className="checkout-card">
              <div className="checkout-card-header">
                <div className="step-num-circle">1</div>
                <div>
                  <h3 className="checkout-card-title">Delivery Location & Contact</h3>
                  <p className="checkout-card-desc">Where should our insulated pod rider meet you?</p>
                </div>
              </div>

              <div className="checkout-fields">
                <div className="form-group">
                  <label className="form-label">Delivery Hub / Campus</label>
                  <div className="hub-preview-box">
                    <MapPin size={18} color="#FF5722" />
                    <div>
                      <strong>{currentLocation.name}</strong>
                      <div style={{ fontSize: '0.78rem', color: '#475569' }}>
                        Type: {currentLocation.type} • Distance: {currentLocation.distance}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="form-row-2col">
                  <div className="form-group">
                    <label className="form-label" htmlFor="recipientName">Recipient Name</label>
                    <div className="input-with-icon">
                      <User size={16} color="#64748B" />
                      <input 
                        type="text" 
                        required
                        id="recipientName"
                        aria-invalid={Boolean(errors.recipientName)}
                        aria-describedby={errors.recipientName ? 'recipientName-error' : undefined}
                        value={recipientName}
                        onChange={(e) => setRecipientName(e.target.value)}
                        className="form-input"
                        placeholder="Your Name"
                      />
                    </div>
                    {errors.recipientName && (
                      <p className="form-error" id="recipientName-error" role="alert">{errors.recipientName}</p>
                    )}
                  </div>

                  <div className="form-group">
                    <label className="form-label" htmlFor="contactNumber">Contact Number (For updates)</label>
                    <div className="input-with-icon">
                      <Phone size={16} color="#64748B" />
                      <input 
                        type="tel" 
                        required
                        id="contactNumber"
                        aria-invalid={Boolean(errors.contactNumber)}
                        aria-describedby={errors.contactNumber ? 'contactNumber-error' : undefined}
                        value={contactNumber}
                        onChange={(e) => setContactNumber(e.target.value)}
                        className="form-input"
                        placeholder="+91 98765 43210"
                      />
                    </div>
                    {errors.contactNumber && (
                      <p className="form-error" id="contactNumber-error" role="alert">{errors.contactNumber}</p>
                    )}
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label" htmlFor="roomDetails">Specific Room / Desk / Landmark</label>
                  <input 
                    type="text" 
                    required
                    id="roomDetails"
                    aria-invalid={Boolean(errors.roomDetails)}
                    aria-describedby={errors.roomDetails ? 'roomDetails-error' : undefined}
                    value={roomDetails}
                    onChange={(e) => setRoomDetails(e.target.value)}
                    className="form-input"
                    placeholder="e.g. Room 204, Block C or 4th Floor Tech Desk"
                  />
                  {errors.roomDetails && (
                    <p className="form-error" id="roomDetails-error" role="alert">{errors.roomDetails}</p>
                  )}
                </div>

                <div className="form-group">
                  <label className="form-label" htmlFor="deliveryNote">Delivery Notes / Spill Prevention Request (Optional)</label>
                  <input 
                    type="text" 
                    id="deliveryNote"
                    value={deliveryNote}
                    onChange={(e) => setDeliveryNote(e.target.value)}
                    className="form-input"
                    placeholder="e.g. Call before coming upstairs; extra napkins"
                  />
                </div>
              </div>
            </div>

            {/* Step 2: Payment Method UI (Simulated) */}
            <div className="checkout-card">
              <div className="checkout-card-header">
                <div className="step-num-circle">2</div>
                <div>
                  <h3 className="checkout-card-title">Payment Method (Simulation)</h3>
                  <p className="checkout-card-desc">Select how you want to pay. No real payments are executed.</p>
                </div>
              </div>

              <div className="payment-options-grid" role="radiogroup" aria-label="Payment method">
                
                {/* UPI Option */}
                <label className={`payment-option-card ${paymentMethod === 'upi' ? 'selected' : ''}`}>
                  <input
                    type="radio"
                    name="paymentMethod"
                    value="upi"
                    checked={paymentMethod === 'upi'}
                    onChange={() => setPaymentMethod('upi')}
                    className="visually-hidden"
                  />
                  <div className="payment-option-top">
                    <div className="payment-radio-circle">
                      {paymentMethod === 'upi' && <div className="payment-radio-dot"></div>}
                    </div>
                    <div className="payment-icon-box">
                      <QrCode size={20} color="#059669" />
                    </div>
                    <div>
                      <div className="payment-opt-title">UPI / QR Code</div>
                      <div className="payment-opt-desc">GPay, PhonePe, Paytm, BHIM</div>
                    </div>
                  </div>
                  {paymentMethod === 'upi' && (
                    <div className="payment-sub-drawer">
                      <span className="demo-gateway-pill">
                        Instant 1-Click Simulated Authorization
                      </span>
                    </div>
                  )}
                </label>

                {/* Card Option */}
                <label className={`payment-option-card ${paymentMethod === 'card' ? 'selected' : ''}`}>
                  <input
                    type="radio"
                    name="paymentMethod"
                    value="card"
                    checked={paymentMethod === 'card'}
                    onChange={() => setPaymentMethod('card')}
                    className="visually-hidden"
                  />
                  <div className="payment-option-top">
                    <div className="payment-radio-circle">
                      {paymentMethod === 'card' && <div className="payment-radio-dot"></div>}
                    </div>
                    <div className="payment-icon-box">
                      <CreditCard size={20} color="#2563EB" />
                    </div>
                    <div>
                      <div className="payment-opt-title">Credit or Debit Card</div>
                      <div className="payment-opt-desc">Visa, Mastercard, RuPay</div>
                    </div>
                  </div>
                  {paymentMethod === 'card' && (
                    <div className="payment-sub-drawer">
                      <div className="card-input-mock">
                        <span>Card: •••• •••• •••• 4242 (Demo Pre-filled)</span>
                      </div>
                    </div>
                  )}
                </label>

                {/* Cash on Delivery */}
                <label className={`payment-option-card ${paymentMethod === 'cod' ? 'selected' : ''}`}>
                  <input
                    type="radio"
                    name="paymentMethod"
                    value="cod"
                    checked={paymentMethod === 'cod'}
                    onChange={() => setPaymentMethod('cod')}
                    className="visually-hidden"
                  />
                  <div className="payment-option-top">
                    <div className="payment-radio-circle">
                      {paymentMethod === 'cod' && <div className="payment-radio-dot"></div>}
                    </div>
                    <div className="payment-icon-box">
                      <Banknote size={20} color="#D97706" />
                    </div>
                    <div>
                      <div className="payment-opt-title">Cash on Delivery (COD)</div>
                      <div className="payment-opt-desc">Pay upon receiving your drink pouch</div>
                    </div>
                  </div>
                  {paymentMethod === 'cod' && (
                    <div className="payment-sub-drawer">
                      <span className="demo-gateway-pill" style={{ background: '#FFFBEB', color: '#B45309' }}>
                        Keep exact cash ready at your hostel/office gate
                      </span>
                    </div>
                  )}
                </label>

              </div>
            </div>

          </div>

          {/* Right Column: Order Review & Demo Confirmation */}
          <div className="checkout-summary-col">
            <div className="summary-panel">
              <h3 className="summary-title">Order Review</h3>

              <div className="checkout-items-preview">
                {cart.map((item) => (
                  <div key={item.id} className="checkout-item-line">
                    <div className="checkout-item-qty">{item.quantity}x</div>
                    <div className="checkout-item-name-col">
                      <span className="checkout-item-title">{item.product.name}</span>
                      <span className="checkout-item-store">{item.product.store}</span>
                      <span className="checkout-item-store checkout-item-options">
                        {formatOptions(item.options)}
                      </span>
                    </div>
                    <div className="checkout-item-total">
                      ₹{getLineTotal(item)}
                    </div>
                  </div>
                ))}
              </div>

              <hr className="summary-divider" />

              {/* Bill Details */}
              <div className="summary-rows">
                <div className="summary-row">
                  <span>Item Subtotal</span>
                  <span>₹{subtotal}</span>
                </div>
                <div className="summary-row">
                  <span>Delivery Partner Fee</span>
                  <span>{deliveryFee === 0 ? <strong style={{ color: '#047857' }}>FREE</strong> : `₹${deliveryFee}`}</span>
                </div>
                <div className="summary-row">
                  <span>Insulated Pod Packaging</span>
                  <span>₹{platformFee}</span>
                </div>
                {discountAmount > 0 && (
                  <div className="summary-row discount-text">
                    <span>Coupon ({appliedCoupon?.code})</span>
                    <span>-₹{discountAmount}</span>
                  </div>
                )}
                <div className="summary-row grand-total-row">
                  <span>Amount to Pay</span>
                  <span className="grand-total-amount">₹{grandTotal}</span>
                </div>
              </div>

              {/* Estimated Delivery Callout */}
              <div className="checkout-eta-callout">
                <Clock size={16} color="#FF5722" />
                <div>
                  <strong>Estimated Delivery:</strong>
                  <div>~{currentLocation.estimate} (~12–18 mins)</div>
                </div>
              </div>

              {/* Place Order CTA Button */}
              <button 
                type="submit" 
                className="btn btn-primary btn-lg full-width-btn"
                id="place-demo-order-btn"
              >
                <span>Place Demo Order • ₹{grandTotal}</span>
                <ArrowRight size={18} />
              </button>

              <div className="checkout-safe-badge">
                <ShieldCheck size={14} color="#10B981" />
                <span>FFE 2026 Student Entrepreneurship Prototype • No Real Charges</span>
              </div>

            </div>
          </div>

        </form>

      </div>
    </div>
  );
}
