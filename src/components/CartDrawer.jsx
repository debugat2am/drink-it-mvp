import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  X, 
  Trash2, 
  Plus, 
  Minus, 
  ShoppingBag, 
  ArrowRight, 
  Tag, 
  Sparkles,
  CupSoda
} from 'lucide-react';
import { useCart } from '../context/CartContext';
import ImageWithFallback from './ImageWithFallback';
import Toast from './Toast';
import { usePopup } from '../hooks/usePopup';
import { FREE_DELIVERY_THRESHOLD, formatOptions, getLineTotal } from '../utils/cartItems';

export default function CartDrawer() {
  const navigate = useNavigate();
  const {
    cart,
    isCartDrawerOpen,
    setIsCartDrawerOpen,
    updateQuantity,
    canAddMore,
    removeFromCart,
    subtotal,
    deliveryFee,
    platformFee,
    discountAmount,
    grandTotal,
    appliedCoupon,
    applyCouponCode,
    removeCoupon,
    currentLocation
  } = useCart();

  const [couponInput, setCouponInput] = useState('');

  const popupRef = usePopup(isCartDrawerOpen, () => setIsCartDrawerOpen(false));

  if (!isCartDrawerOpen) return null;

  const handleApplyCoupon = (e) => {
    e.preventDefault();
    if (!couponInput) return;
    applyCouponCode(couponInput);
    setCouponInput('');
  };

  const handleGoToCheckout = () => {
    setIsCartDrawerOpen(false);
    navigate('/checkout', { replace: true });
  };

  const remainingForFreeDelivery = Math.max(0, FREE_DELIVERY_THRESHOLD - subtotal);
  const freeDeliveryProgress = Math.min(100, (subtotal / FREE_DELIVERY_THRESHOLD) * 100);

  return (
    <div className="modal-backdrop" onClick={() => setIsCartDrawerOpen(false)}>
      <div 
        ref={popupRef}
        tabIndex={-1}
        className="cart-drawer-panel"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-label="Shopping Cart Drawer"
      >
        {/* Drawer Header */}
        <div className="drawer-header">
          <div className="drawer-title-col">
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <ShoppingBag size={20} color="#FF5722" />
              <h3 className="drawer-title">Your Drink Bag</h3>
            </div>
            <span className="drawer-subtitle">
              Delivering to {currentLocation.name.split('—')[0]} (~{currentLocation.estimate})
            </span>
          </div>
          <button 
            className="drawer-close-btn"
            onClick={() => setIsCartDrawerOpen(false)}
            aria-label="Close cart"
          >
            <X size={20} />
          </button>
        </div>

        {/* Free Delivery Bar */}
        {cart.length > 0 && (
          <div className="free-delivery-banner">
            {remainingForFreeDelivery > 0 ? (
              <div className="delivery-bar-text">
                Add <strong>₹{remainingForFreeDelivery}</strong> more for <strong>FREE Delivery</strong>!
              </div>
            ) : (
              <div className="delivery-bar-text success">
                You have unlocked <strong>FREE Delivery</strong>!
              </div>
            )}
            <div className="progress-bar-track">
              <div 
                className="progress-bar-fill" 
                style={{ width: `${freeDeliveryProgress}%` }}
              ></div>
            </div>
          </div>
        )}

        {/* Drawer Scrollable Body */}
        <div className="drawer-body">
          {cart.length === 0 ? (
            <div className="cart-empty-state">
              <div className="empty-cart-icon">
                <CupSoda size={48} color="#FF5722" aria-hidden="true" />
              </div>
              <h4>Your bag is thirsty!</h4>
              <p>Explore our beverage catalog to discover refreshing cold brews, fruit coolers, and shakes.</p>
              <button 
                className="btn btn-primary"
                onClick={() => {
                  setIsCartDrawerOpen(false);
                  navigate('/explore', { replace: true });
                }}
              >
                Browse Drinks
              </button>
            </div>
          ) : (
            <div className="cart-items-list">
              {cart.map((item) => (
                <div key={item.id} className="cart-drawer-item">
                  <ImageWithFallback 
                    src={item.product.image} 
                    alt={item.product.name} 
                    className="cart-item-thumb" 
                  />

                  <div className="cart-item-details">
                    <div className="cart-item-store">{item.product.store}</div>
                    <div className="cart-item-name">{item.product.name}</div>
                    {item.options && (
                      <div className="cart-item-specs">
                        {formatOptions(item.options)}
                      </div>
                    )}
                    <div className="cart-item-price">
                      ₹{getLineTotal(item)}
                      <span className="cart-item-unit-price"> (₹{item.unitPrice} each)</span>
                    </div>
                  </div>

                  <div className="cart-item-controls">
                    <div className="cart-qty-pill">
                      <button 
                        className="qty-btn"
                        onClick={() => updateQuantity(item.id, -1)}
                        aria-label="Decrease quantity"
                      >
                        <Minus size={12} />
                      </button>
                      <span className="qty-number">{item.quantity}</span>
                      <button 
                        className="qty-btn"
                        onClick={() => updateQuantity(item.id, 1)}
                        disabled={!canAddMore(item.product)}
                        aria-label="Increase quantity"
                      >
                        <Plus size={12} />
                      </button>
                    </div>

                    <button 
                      className="cart-remove-item-btn"
                      onClick={() => removeFromCart(item.id)}
                      title="Remove item"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              ))}

              {/* Coupon Section */}
              <div className="coupon-card">
                <div className="coupon-header">
                  <Tag size={15} color="#FF5722" />
                  <span style={{ fontWeight: 600, fontSize: '0.85rem' }}>Promo Coupons</span>
                </div>

                {appliedCoupon ? (
                  <div className="applied-coupon-row">
                    <div className="applied-coupon-code">
                      <span>✓ {appliedCoupon.code}</span>
                      <span className="applied-savings">Saved ₹{appliedCoupon.discount}</span>
                    </div>
                    <button className="remove-coupon-btn" onClick={removeCoupon}>
                      Remove
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleApplyCoupon} className="coupon-form">
                    <input 
                      type="text" 
                      placeholder="Try: DRINKIT50 or FIRSTDRINK"
                      value={couponInput}
                      onChange={(e) => setCouponInput(e.target.value)}
                      className="coupon-input"
                      aria-label="Promo code"
                    />
                    <button type="submit" className="coupon-btn">
                      Apply
                    </button>
                  </form>
                )}
              </div>

              {/* Bill Details Breakdown */}
              <div className="bill-card">
                <h5 className="bill-title">Bill Breakdown</h5>

                <div className="bill-row">
                  <span>Item Subtotal</span>
                  <span>₹{subtotal}</span>
                </div>

                <div className="bill-row">
                  <span>
                    Delivery Partner Fee
                    {deliveryFee === 0 && <span className="free-tag"> FREE</span>}
                  </span>
                  <span>{deliveryFee === 0 ? <span style={{ color: '#047857', fontWeight: 600 }}>₹0</span> : `₹${deliveryFee}`}</span>
                </div>

                <div className="bill-row">
                  <span>Platform & Packaging Fee</span>
                  <span>₹{platformFee}</span>
                </div>

                {discountAmount > 0 && (
                  <div className="bill-row discount-row">
                    <span>Coupon Savings ({appliedCoupon?.code})</span>
                    <span>-₹{discountAmount}</span>
                  </div>
                )}

                <div className="bill-row total-row">
                  <span>To Pay (Demo)</span>
                  <span className="total-amount">₹{grandTotal}</span>
                </div>
              </div>

              {/* Student Pitch Prototype Disclaimer */}
              <div className="cart-demo-note">
                <Sparkles size={13} color="#FF9800" />
                <span>Prototype Demonstration • No real money or delivery dispatch</span>
              </div>
            </div>
          )}
        </div>

        {/* Drawer Footer CTA */}
        <Toast inDrawer />

        {cart.length > 0 && (
          <div className="drawer-footer">
            <button 
              className="btn btn-primary checkout-action-btn"
              onClick={handleGoToCheckout}
              id="drawer-checkout-btn"
            >
              <span>Proceed to Checkout</span>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <span className="checkout-btn-price">₹{grandTotal}</span>
                <ArrowRight size={18} />
              </div>
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
