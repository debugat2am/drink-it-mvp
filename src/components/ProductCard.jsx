import React, { useState } from 'react';
import { Star, Clock, Heart, Plus, Minus, CupSoda } from 'lucide-react';
import { useCart } from '../context/CartContext';

export default function ProductCard({ product }) {
  const { 
    cart, 
    addToCart, 
    updateQuantity, 
    canAddMore, 
    isFavorite, 
    toggleFavorite, 
    setActiveProduct 
  } = useCart();

  const [imgError, setImgError] = useState(false);

  // The card shows the total across all versions; +/- changes the last version in the cart
  const cartItems = cart.filter((item) => item.product.id === product.id);
  const cartItem = cartItems.at(-1);
  const cartQuantity = cartItems.reduce((sum, item) => sum + item.quantity, 0);
  const favorited = isFavorite(product.id);

  const getBadgeClass = (tag) => {
    const lower = tag.toLowerCase();
    if (lower.includes('bestseller') || lower.includes('special')) return 'badge-bestseller';
    if (lower.includes('recommended') || lower.includes('choice')) return 'badge-recommended';
    if (lower.includes('popular') || lower.includes('tooth')) return 'badge-popular';
    return 'badge-new';
  };

  const handleCardClick = (e) => {
    // Avoid opening modal if user clicked on heart or cart buttons
    if (e.target.closest('.card-action-btn')) return;
    setActiveProduct(product);
  };

  return (
    <div className="product-card" onClick={handleCardClick} id={`product-${product.id}`}>
      {/* Top Media Container */}
      <div className="card-media-wrapper">
        {!imgError ? (
          <img 
            src={product.image} 
            alt={product.name} 
            className="card-img"
            loading="lazy"
            onError={() => setImgError(true)}
          />
        ) : (
          <div className="card-fallback-img">
            <CupSoda size={24} aria-hidden="true" />
            <span>{product.name}</span>
          </div>
        )}

        {/* Favorite Heart Button */}
        <button 
          className={`card-action-btn card-heart-btn ${favorited ? 'favorited' : ''}`}
          onClick={(e) => {
            e.stopPropagation();
            toggleFavorite(product.id);
          }}
          aria-label={favorited ? 'Remove from favorites' : 'Add to favorites'}
        >
          <Heart size={16} fill={favorited ? '#EF4444' : 'none'} color={favorited ? '#EF4444' : '#1E293B'} />
        </button>

        {/* Floating Delivery & Temp Badges */}
        <div className="card-floating-badges">
          <span className="card-eta-badge">
            <Clock size={11} />
            {product.deliveryTime}m
          </span>
          <span className="card-temp-badge">
            {product.temperature === 'Hot' ? 'Hot' : 'Iced'}
          </span>
        </div>

        {/* Highlight Tag */}
        {product.tags && product.tags.length > 0 && (
          <div className="card-primary-tag">
            <span className={`tag-badge ${getBadgeClass(product.tags[0])}`}>
              {product.tags[0]}
            </span>
          </div>
        )}
      </div>

      {/* Product Content Details */}
      <div className="card-content">
        <div className="card-store-row">
          <span className="card-store-name">{product.store}</span>
          <div className="card-rating-badge">
            <Star size={12} fill="#F59E0B" color="#F59E0B" />
            <span>{product.rating}</span>
            <span className="rating-count">({product.reviews})</span>
          </div>
        </div>

        <h3 className="card-title" title={product.name}>
          {/* The click bubbles up to the card, which opens the popup */}
          <button type="button" className="card-title-btn" aria-haspopup="dialog">{product.name}</button>
        </h3>

        <p className="card-description">
          {product.description}
        </p>

        {/* Bottom Pricing & Add to Cart row */}
        <div className="card-footer">
          <div className="card-price-col">
            <div className="card-price-row">
              <span className="card-price-symbol">₹</span>
              <span className="card-price-value">{product.price}</span>
              {product.originalPrice && (
                <span className="card-price-original">₹{product.originalPrice}</span>
              )}
            </div>
            <span className="card-volume-info">{product.volume}</span>
          </div>

          <div className="card-actions">
            {cartItem ? (
              <div className="cart-qty-pill card-action-btn" onClick={(e) => e.stopPropagation()}>
                <button 
                  className="qty-btn"
                  onClick={() => updateQuantity(cartItem.id, -1)}
                  aria-label="Decrease quantity"
                >
                  <Minus size={13} />
                </button>
                <span className="qty-number">{cartQuantity}</span>
                <button 
                  className="qty-btn"
                  onClick={() => updateQuantity(cartItem.id, 1)}
                  disabled={!canAddMore(product)}
                  aria-label="Increase quantity"
                >
                  <Plus size={13} />
                </button>
              </div>
            ) : (
              <button 
                className="btn btn-primary btn-sm add-cart-btn card-action-btn"
                onClick={(e) => {
                  e.stopPropagation();
                  addToCart(product, 1);
                }}
                id={`add-btn-${product.id}`}
              >
                <Plus size={14} />
                <span>Add</span>
              </button>
            )}
          </div>
        </div>

      </div>
    </div>
  );
}
