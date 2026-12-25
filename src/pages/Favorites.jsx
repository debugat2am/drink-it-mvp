import React from 'react';
import { Link } from 'react-router-dom';
import { Heart, ArrowRight } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { PRODUCTS } from '../data/products';
import ProductCard from '../components/ProductCard';

export default function Favorites() {
  const { favorites } = useCart();

  const favoriteProducts = PRODUCTS.filter((p) => favorites.includes(p.id));

  return (
    <div className="favorites-page">
      <div className="container">
        
        {/* Page Header */}
        <div className="favorites-header-row">
          <div>
            <div className="section-eyebrow">
              <Heart size={14} color="#EF4444" fill="#EF4444" />
              <span>Saved for Later</span>
            </div>
            <h1 className="page-main-heading">
              Your Favorite Drinks ({favoriteProducts.length})
            </h1>
            <p className="page-sub-heading">
              Keep your go-to study brews, dessert shakes, and refreshing sodas handy for 1-click reordering.
            </p>
          </div>

          <Link to="/explore" className="btn btn-secondary btn-sm hide-on-mobile">
            <span>Explore More Drinks</span>
            <ArrowRight size={14} />
          </Link>
        </div>

        {favoriteProducts.length > 0 ? (
          <div className="products-grid">
            {favoriteProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        ) : (
          <div className="empty-favorites-card">
            <div className="empty-fav-icon">
              <Heart size={48} color="#EF4444" aria-hidden="true" />
            </div>
            <h3>No favorites saved yet</h3>
            <p>
              Tap the heart icon on any beverage card to save your favorite cold brews, lemonades, and matcha for quick access.
            </p>
            <Link to="/explore" className="btn btn-primary btn-lg">
              <span>Discover Drinks</span>
              <ArrowRight size={18} />
            </Link>
          </div>
        )}

      </div>
    </div>
  );
}
