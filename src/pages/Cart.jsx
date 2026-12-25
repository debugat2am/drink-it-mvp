import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { 
  Trash2, 
  Plus, 
  Minus, 
  ArrowRight, 
  Tag, 
  Sparkles, 
  MapPin, 
  ArrowLeft,
  ShieldCheck,
  CupSoda
} from 'lucide-react';
import { useCart } from '../context/CartContext';
import ImageWithFallback from '../components/ImageWithFallback';
import { FREE_DELIVERY_THRESHOLD, formatOptions, getLineTotal } from '../utils/cartItems';
import { PRODUCTS } from '../data/products';

export default function Cart() {
  const navigate = useNavigate();
  const {
    cart,
    updateQuantity,
    canAddMore,
    removeFromCart,
    clearCart,
    subtotal,
    deliveryFee,
    platformFee,
    discountAmount,
    grandTotal,
    appliedCoupon,
    applyCouponCode,
    removeCoupon,
    currentLocation,
    addToCart
  } = useCart();

  const [couponText, setCouponText] = useState('');

  const remainingForFreeDelivery = Math.max(0, FREE_DELIVERY_THRESHOLD - subtotal);
  const freeDeliveryProgress = Math.min(100, (subtotal / FREE_DELIVERY_THRESHOLD) * 100);

  // Suggested snack/drink add-ons not yet in cart
  const suggestedAddons = PRODUCTS.filter(
    (p) => !cart.some((c) => c.product.id === p.id)
  ).slice(0, 3);

  const handleApplyCoupon = (e) => {
    e.preventDefault();
    if (!couponText) return;
    applyCouponCode(couponText);
    setCouponText('');
  };

  if (cart.length === 0) {
    return (
      <div className="cart-page-empty">
        <div className="container">
          <div className="empty-cart-card">
            <div className="empty-cart-icon">
              <CupSoda size={48} color="#FF5722" aria-hidden="true" />
            </div>
            <h2>Your Cart is Empty</h2>
            <p>
              Looks like you haven't added any beverages to your bag yet. 
              Find cold brews, fresh lemonades, and thick shakes dispatched from nearby cafés.
            </p>
            <div style={{ display: 'flex', gap: '12px', justifyContent: 'center', marginTop: '16px' }}>
              <Link to="/explore" className="btn btn-primary btn-lg">
                <span>Browse Beverage Catalog</span>
                <ArrowRight size={18} />
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="cart-page">
      <div className="container">
        
        {/* Navigation Breadcrumb */}
        <div className="page-breadcrumb">
          <Link to="/explore" className="breadcrumb-back-link">
            <ArrowLeft size={16} />
            <span>Continue Shopping</span>
          </Link>
        </div>

        <h1 className="page-main-heading" style={{ marginBottom: '8px' }}>
          Your Drink Bag ({cart.reduce((sum, i) => sum + i.quantity, 0)} items)
        </h1>
        <p className="page-sub-heading" style={{ marginBottom: '28px' }}>
          Review your items and proceed to the demo checkout.
        </p>

        {/* Free Delivery Banner */}
        <div className="free-delivery-banner cart-page-banner">
          {remainingForFreeDelivery > 0 ? (
            <div className="delivery-bar-text">
              Add <strong>₹{remainingForFreeDelivery}</strong> more for <strong>FREE Delivery</strong>!
            </div>
          ) : (
            <div className="delivery-bar-text success">
              Congratulations! You unlocked <strong>FREE Delivery</strong> on this order.
            </div>
          )}
          <div className="progress-bar-track">
            <div 
              className="progress-bar-fill" 
              style={{ width: `${freeDeliveryProgress}%` }}
            ></div>
          </div>
        </div>

        {/* Two-Column Cart Layout */}
        <div className="cart-page-grid">
          
          {/* Left Column: Items List */}
          <div className="cart-items-column">
            
            <div className="cart-items-panel">
              <div className="panel-header-row">
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <MapPin size={16} color="#FF5722" />
                  <span style={{ fontWeight: 600, fontSize: '0.92rem' }}>
                    Deliver to: {currentLocation.name} (~{currentLocation.estimate})
                  </span>
                </div>
                <button className="clear-cart-text-btn" onClick={clearCart}>
                  Clear Cart
                </button>
              </div>

              <div className="cart-table">
                {cart.map((item) => (
                  <div key={item.id} className="cart-row">
                    <ImageWithFallback 
                      src={item.product.image} 
                      alt={item.product.name} 
                      className="cart-row-img"
                    />

                    <div className="cart-row-info">
                      <div className="cart-row-store">{item.product.store}</div>
                      <h4 className="cart-row-title">{item.product.name}</h4>
                      {item.options && (
                        <div className="cart-row-options">
                          {formatOptions(item.options)}
                        </div>
                      )}
                      <div className="cart-row-price-mobile hide-on-desktop">
                        ₹{getLineTotal(item)}
                      </div>
                    </div>

                    <div className="cart-row-qty-controls">
                      <div className="cart-qty-pill">
                        <button 
                          className="qty-btn"
                          onClick={() => updateQuantity(item.id, -1)}
                          aria-label="Decrease quantity"
                        >
                          <Minus size={13} />
                        </button>
                        <span className="qty-number">{item.quantity}</span>
                        <button 
                          className="qty-btn"
                          onClick={() => updateQuantity(item.id, 1)}
                          disabled={!canAddMore(item.product)}
                          aria-label="Increase quantity"
                        >
                          <Plus size={13} />
                        </button>
                      </div>

                      <button 
                        className="cart-row-delete-btn"
                        onClick={() => removeFromCart(item.id)}
                        aria-label="Delete item"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>

                    <div className="cart-row-total-price hide-on-mobile">
                      ₹{getLineTotal(item)}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Quick Add-on Upsells */}
            {suggestedAddons.length > 0 && (
              <div className="cart-addons-section">
                <h4 className="addons-title">
                  <Sparkles size={16} color="#FF5722" /> People Also Pair With:
                </h4>
                <div className="addons-grid">
                  {suggestedAddons.map((drink) => (
                    <div key={drink.id} className="addon-card">
                      <ImageWithFallback src={drink.image} alt={drink.name} className="addon-img" />
                      <div className="addon-info">
                        <div className="addon-name">{drink.name}</div>
                        <div className="addon-price">₹{drink.price}</div>
                      </div>
                      <button 
                        className="btn btn-secondary btn-sm addon-btn"
                        onClick={() => addToCart(drink, 1)}
                      >
                        + Add
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

          </div>

          {/* Right Column: Order Summary & Checkout Action */}
          <div className="cart-summary-column">
            
            <div className="summary-panel">
              <h3 className="summary-title">Order Summary</h3>

              {/* Promo Coupon Card */}
              <div className="summary-coupon-box">
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '8px' }}>
                  <Tag size={15} color="#FF5722" />
                  <span style={{ fontSize: '0.85rem', fontWeight: 600 }}>Apply Promo Code</span>
                </div>

                {appliedCoupon ? (
                  <div className="applied-coupon-pill">
                    <div>
                      <span style={{ fontWeight: 700, color: '#047857' }}>✓ {appliedCoupon.code}</span>
                      <span style={{ fontSize: '0.78rem', color: '#64748B', display: 'block' }}>Saved ₹{appliedCoupon.discount}</span>
                    </div>
                    <button className="remove-coupon-btn" onClick={removeCoupon}>
                      Remove
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleApplyCoupon} className="coupon-form">
                    <input 
                      type="text" 
                      placeholder="Try: DRINKIT50"
                      value={couponText}
                      onChange={(e) => setCouponText(e.target.value)}
                      className="coupon-input"
                      aria-label="Promo code"
                    />
                    <button type="submit" className="coupon-btn">
                      Apply
                    </button>
                  </form>
                )}
              </div>

              {/* Cost Rows */}
              <div className="summary-rows">
                <div className="summary-row">
                  <span>Item Subtotal</span>
                  <span>₹{subtotal}</span>
                </div>

                <div className="summary-row">
                  <span>Delivery Partner Fee</span>
                  <span>{deliveryFee === 0 ? <span style={{ color: '#047857', fontWeight: 600 }}>FREE</span> : `₹${deliveryFee}`}</span>
                </div>

                <div className="summary-row">
                  <span>Insulated Thermal Packaging</span>
                  <span>₹{platformFee}</span>
                </div>

                {discountAmount > 0 && (
                  <div className="summary-row discount-text">
                    <span>Coupon Discount</span>
                    <span>-₹{discountAmount}</span>
                  </div>
                )}

                <hr className="summary-divider" />

                <div className="summary-row grand-total-row">
                  <span>Grand Total</span>
                  <span className="grand-total-amount">₹{grandTotal}</span>
                </div>
              </div>

              {/* Prototype Checkout Notice */}
              <div className="prototype-summary-badge">
                <ShieldCheck size={16} color="#4F46E5" />
                <div>
                  <strong>Demo Checkout</strong>
                  <p>No real payment gateway is hooked up. All transactions are simulated for the FFE Entrepreneurship project.</p>
                </div>
              </div>

              {/* Proceed to Checkout CTA */}
              <button 
                className="btn btn-primary btn-lg full-width-btn"
                onClick={() => navigate('/checkout')}
                id="cart-page-checkout-btn"
              >
                <span>Proceed to Checkout</span>
                <ArrowRight size={18} />
              </button>

            </div>

          </div>

        </div>

      </div>
    </div>
  );
}
