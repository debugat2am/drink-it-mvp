import React, { useState } from 'react';
import {
  X,
  Star,
  Clock,
  Heart,
  Plus,
  Minus,
  Flame,
  Droplet,
  Store,
  ShieldCheck,
  ShoppingBag,
  CupSoda
} from 'lucide-react';
import { useCart } from '../context/CartContext';
import { usePopup } from '../hooks/usePopup';
import { MAX_PER_DRINK, SIZE_OPTIONS, getDrinkQuantity, getUnitPrice, isHot } from '../utils/cartItems';

// Mounted only while open, so every popup starts with default options
export default function ProductModal() {
  const { activeProduct } = useCart();
  return activeProduct ? <ProductModalContent key={activeProduct.id} /> : null;
}

function ProductModalContent() {
  const { 
    activeProduct, 
    setActiveProduct, 
    cart, 
    addToCart, 
    isFavorite, 
    toggleFavorite 
  } = useCart();

  const [quantity, setQuantity] = useState(1);
  const [size, setSize] = useState('Regular');
  const [ice, setIce] = useState('Standard Ice');
  const [sugar, setSugar] = useState('Normal Sweet');
  const [imgError, setImgError] = useState(false);

  const popupRef = usePopup(true, () => setActiveProduct(null));

  const favorited = isFavorite(activeProduct.id);

  const unitPrice = getUnitPrice(activeProduct, size);
  const room = MAX_PER_DRINK - getDrinkQuantity(cart, activeProduct.id);
  const itemTotal = unitPrice * quantity;

  const handleAddToCart = () => {
    addToCart(activeProduct, quantity, {
      size,
      ice,
      sugar
    }, unitPrice);
    setActiveProduct(null);
  };

  return (
    <div className="modal-backdrop" onClick={() => setActiveProduct(null)}>
      <div 
        ref={popupRef}
        tabIndex={-1}
        className="modal-content product-detail-modal"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-product-title"
      >
        {/* Close Button */}
        <button 
          className="modal-close-btn"
          onClick={() => setActiveProduct(null)}
          aria-label="Close dialog"
        >
          <X size={20} />
        </button>

        <div className="product-modal-grid">
          
          {/* Left Media Area */}
          <div className="modal-media-col">
            <div className="modal-img-wrapper">
              {!imgError ? (
                <img 
                  src={activeProduct.image} 
                  alt={activeProduct.name} 
                  className="modal-product-img"
                  onError={() => setImgError(true)}
                />
              ) : (
                <div className="modal-img-fallback">
                  <CupSoda size={48} color="#9F1239" aria-hidden="true" />
                  <span>{activeProduct.name}</span>
                </div>
              )}

              {/* Floating badges */}
              <div className="modal-floating-badges">
                <span className="card-eta-badge">
                  <Clock size={12} />
                  ~{activeProduct.deliveryTime} mins to your spot
                </span>
                <span className="card-temp-badge">
                  {activeProduct.temperature === 'Hot' ? 'Steaming Hot' : 'Chilled / Iced'}
                </span>
              </div>
            </div>

            {/* Quick Specs Cards */}
            <div className="modal-specs-row">
              <div className="modal-spec-card">
                <Flame size={14} color="#FF5722" />
                <div>
                  <div className="spec-val">{activeProduct.calories || '120 kcal'}</div>
                  <div className="spec-lbl">Energy</div>
                </div>
              </div>
              <div className="modal-spec-card">
                <Droplet size={14} color="#0284C7" />
                <div>
                  <div className="spec-val">{activeProduct.volume || '350 ml'}</div>
                  <div className="spec-lbl">Serving Size</div>
                </div>
              </div>
              <div className="modal-spec-card">
                <ShieldCheck size={14} color="#10B981" />
                <div>
                  <div className="spec-val">100% Spill-Proof</div>
                  <div className="spec-lbl">Seal Guaranteed</div>
                </div>
              </div>
            </div>
          </div>

          {/* Right Product Details & Customization Area */}
          <div className="modal-info-col">
            <div className="modal-store-bar">
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <Store size={15} color="#FF5722" />
                <span className="modal-store-name">{activeProduct.store}</span>
              </div>
              <div className="modal-rating-badge">
                <Star size={13} fill="#F59E0B" color="#F59E0B" />
                <span style={{ fontWeight: 700 }}>{activeProduct.rating}</span>
                <span style={{ color: '#64748B', fontSize: '0.8rem' }}>({activeProduct.reviews} verified reviews)</span>
              </div>
            </div>

            <h2 id="modal-product-title" className="modal-title">
              {activeProduct.name}
            </h2>

            <p className="modal-desc">
              {activeProduct.description}
            </p>

            {/* Occasion / Mood tags */}
            {activeProduct.occasions && (
              <div className="modal-occasions-row">
                <span style={{ fontSize: '0.78rem', color: '#64748B', fontWeight: 600 }}>Best suited for:</span>
                <div className="occasions-pills">
                  {activeProduct.occasions.map((occ) => (
                    <span key={occ} className="occasion-mini-pill">
                      {occ}
                    </span>
                  ))}
                </div>
              </div>
            )}

            <hr className="modal-divider" />

            {/* Customization Options */}
            <div className="customization-section">
              {/* Size Selection */}
              <div className="custom-option-group">
                <label className="custom-label">Select Serving Size</label>
                <div className="custom-chips">
                  {SIZE_OPTIONS.map((opt) => (
                    <button
                      key={opt}
                      type="button"
                      className={`custom-chip ${size === opt ? 'active' : ''}`}
                      onClick={() => setSize(opt)}
                    >
                      {opt}
                    </button>
                  ))}
                </div>
              </div>

              {/* Sweetness Preference */}
              <div className="custom-option-group">
                <label className="custom-label">Sweetness Level</label>
                <div className="custom-chips">
                  {['Zero Sugar', 'Less Sweet (50%)', 'Normal Sweet', 'Extra Sweet'].map((opt) => (
                    <button
                      key={opt}
                      type="button"
                      className={`custom-chip ${sugar === opt ? 'active' : ''}`}
                      onClick={() => setSugar(opt)}
                    >
                      {opt}
                    </button>
                  ))}
                </div>
              </div>

              {/* Ice Temperature */}
              {!isHot(activeProduct) && (
                <div className="custom-option-group">
                  <label className="custom-label">Ice / Chill Preference</label>
                  <div className="custom-chips">
                    {['No Ice', 'Less Ice', 'Standard Ice', 'Extra Chilled'].map((opt) => (
                      <button
                        key={opt}
                        type="button"
                        className={`custom-chip ${ice === opt ? 'active' : ''}`}
                        onClick={() => setIce(opt)}
                      >
                        {opt}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <hr className="modal-divider" />

            {/* Bottom Modal CTA with Quantity and Total Price */}
            <div className="modal-footer-action">
              
              <div className="modal-qty-container">
                <button 
                  className="modal-qty-btn"
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  aria-label="Decrease quantity"
                >
                  <Minus size={16} />
                </button>
                <span className="modal-qty-count">{quantity}</span>
                <button 
                  className="modal-qty-btn"
                  onClick={() => setQuantity(quantity + 1)}
                  disabled={quantity >= room}
                  aria-label="Increase quantity"
                >
                  <Plus size={16} />
                </button>
              </div>

              <button 
                className="btn btn-secondary btn-icon"
                onClick={() => toggleFavorite(activeProduct.id)}
                aria-label={favorited ? 'Remove from favorites' : 'Save to favorites'}
                title={favorited ? 'Remove from favorites' : 'Save to favorites'}
              >
                <Heart size={18} fill={favorited ? '#EF4444' : 'none'} color={favorited ? '#EF4444' : '#1E293B'} />
              </button>

              <button 
                className="btn btn-primary modal-add-btn"
                onClick={handleAddToCart}
                disabled={room <= 0}
                id="modal-add-to-cart-btn"
              >
                <ShoppingBag size={18} />
                <span>{room > 0 ? `Add to Cart • ₹${itemTotal}` : `Limit of ${MAX_PER_DRINK} in cart`}</span>
              </button>

            </div>

          </div>

        </div>
      </div>
    </div>
  );
}
