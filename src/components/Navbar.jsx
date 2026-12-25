import React, { useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { 
  Coffee, 
  MapPin, 
  ShoppingBag, 
  Heart, 
  Clock, 
  Search, 
  Menu, 
  X, 
  ChevronDown,
  Sparkles,
  PackageCheck
} from 'lucide-react';
import { useCart } from '../context/CartContext';

export default function Navbar() {
  const location = useLocation();
  const { 
    totalItemCount, 
    subtotal, 
    favorites, 
    orders, 
    currentLocation, 
    setIsCartDrawerOpen,
    setIsLocationModalOpen 
  } = useCart();
  
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const menuButtonRef = useRef(null);

  // Close the menu whenever the page changes, including with the Back button.
  // Pages reached by editing the address all share one key, so add the address.
  const pageAddress = location.key + location.pathname + location.search;
  const [menuAddress, setMenuAddress] = useState(pageAddress);
  if (menuAddress !== pageAddress) {
    setMenuAddress(pageAddress);
    setMobileMenuOpen(false);
  }

  const openCart = () => {
    setMobileMenuOpen(false);
    setIsCartDrawerOpen(true);
  };

  const openLocationFromMenu = () => {
    // The menu closes, so closing the popup should return keyboard focus here
    menuButtonRef.current.focus();
    setMobileMenuOpen(false);
    setIsLocationModalOpen(true);
  };

  const isActive = (path) => {
    if (path === '/' && location.pathname === '/') return true;
    if (path !== '/' && location.pathname.startsWith(path)) return true;
    return false;
  };

  return (
    <>
      {/* Top Program Announcement Banner */}
      <div className="prototype-top-banner">
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span className="prototype-badge">Startup MVP</span>
          <span>Drink It — FFE Entrepreneurship Program 2026 Prototype. Beverage-first quick commerce.</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <span style={{ fontSize: '0.75rem', opacity: 0.85, display: 'none' }} className="hide-on-mobile">
            Simulated Local Quick-Delivery
          </span>
          <span className="prototype-badge" style={{ background: 'rgba(245, 158, 11, 0.25)', color: '#FDE68A', borderColor: '#F59E0B' }}>
            Assignment 3
          </span>
        </div>
      </div>

      {/* Main Sticky Navbar */}
      <header className="navbar-wrapper">
        <div className="container">
          <div className="navbar-content">
            
            {/* Logo & Tagline */}
            <div className="nav-left">
              <Link to="/" className="brand-logo" onClick={() => setMobileMenuOpen(false)}>
                <div className="brand-icon-wrapper">
                  <Coffee size={22} className="brand-cup-icon" />
                  <span className="brand-dot"></span>
                </div>
                <div className="brand-text-col">
                  <div className="brand-title">
                    Drink<span className="brand-title-accent">It</span>
                  </div>
                  <span className="brand-tagline">Your Craving. Delivered.</span>
                </div>
              </Link>

              {/* Location Picker Button */}
              <button 
                className="location-pill-btn"
                onClick={() => setIsLocationModalOpen(true)}
                title="Change delivery location"
                id="navbar-location-btn"
              >
                <div className="location-icon-badge">
                  <MapPin size={15} />
                </div>
                <div className="location-text-col">
                  <div className="location-heading">
                    <span className="location-name">{currentLocation.name.split('—')[0]}</span>
                    <ChevronDown size={14} className="location-chevron" />
                  </div>
                  <span className="location-estimate">
                    <Clock size={11} style={{ display: 'inline', marginRight: '3px' }} />
                    {currentLocation.estimate}
                  </span>
                </div>
              </button>
            </div>

            {/* Desktop Navigation Links */}
            <nav className="nav-center nav-desktop-only">
              <Link to="/" className={`nav-link ${isActive('/') ? 'active' : ''}`}>
                Home
              </Link>
              <Link to="/explore" className={`nav-link ${isActive('/explore') ? 'active' : ''}`}>
                <Search size={15} />
                Explore Drinks
              </Link>
              <Link to="/favorites" className={`nav-link ${isActive('/favorites') ? 'active' : ''}`}>
                <Heart size={15} />
                Favorites
                {favorites.length > 0 && (
                  <span className="nav-badge-pill">{favorites.length}</span>
                )}
              </Link>
              <Link to="/orders" className={`nav-link ${isActive('/orders') ? 'active' : ''}`}>
                <PackageCheck size={15} />
                Orders
                {orders.length > 0 && (
                  <span className="nav-badge-pill active-orders">{orders.length}</span>
                )}
              </Link>
            </nav>

            {/* Right CTAs: Cart Drawer trigger */}
            <div className="nav-right">
              <Link 
                to="/" 
                state={{ scrollTo: 'craving-matcher' }}
                className="btn btn-secondary btn-sm nav-desktop-only"
                style={{ borderRadius: '12px', fontSize: '0.85rem' }}
              >
                <Sparkles size={14} color="#FF5722" />
                Craving Matcher
              </Link>

              {/* Cart Button */}
              <button 
                className="cart-nav-btn"
                onClick={openCart}
                id="navbar-cart-btn"
                aria-label={`Cart with ${totalItemCount} items`}
              >
                <div className="cart-icon-box">
                  <ShoppingBag size={18} />
                  {totalItemCount > 0 && (
                    <span className="cart-count-bubble">{totalItemCount}</span>
                  )}
                </div>
                <div className="cart-nav-text nav-desktop-only">
                  <span className="cart-nav-label">Cart</span>
                  <span className="cart-nav-price">₹{subtotal}</span>
                </div>
              </button>

              {/* Mobile Menu Hamburger */}
              <button 
                ref={menuButtonRef}
                className="mobile-hamburger-btn nav-mobile-only"
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                aria-label="Toggle navigation menu"
              >
                {mobileMenuOpen ? <X size={22} /> : <Menu size={22} />}
              </button>
            </div>

          </div>
        </div>

        {/* Mobile Dropdown Menu */}
        {mobileMenuOpen && (
          <div className="mobile-drawer-menu nav-mobile-only">
            <div className="mobile-drawer-header">
              <button type="button" className="mobile-location-row" onClick={openLocationFromMenu}>
                <MapPin size={16} color="#FF5722" />
                <span>
                  <span style={{ display: 'block', fontWeight: 600, fontSize: '0.9rem' }}>{currentLocation.name}</span>
                  <span style={{ display: 'block', fontSize: '0.75rem', color: '#64748B' }}>Deliver in {currentLocation.estimate}</span>
                </span>
              </button>
            </div>

            <nav className="mobile-nav-list">
              <Link to="/" onClick={() => setMobileMenuOpen(false)} className={`mobile-nav-item ${isActive('/') ? 'active' : ''}`}>
                <span>Home</span>
              </Link>
              <Link to="/explore" onClick={() => setMobileMenuOpen(false)} className={`mobile-nav-item ${isActive('/explore') ? 'active' : ''}`}>
                <span>Explore Drinks Catalog</span>
                <span className="mobile-pill">20+ Drinks</span>
              </Link>
              <Link to="/favorites" onClick={() => setMobileMenuOpen(false)} className={`mobile-nav-item ${isActive('/favorites') ? 'active' : ''}`}>
                <span>Favorites</span>
                <span className="mobile-pill">{favorites.length} saved</span>
              </Link>
              <Link to="/orders" onClick={() => setMobileMenuOpen(false)} className={`mobile-nav-item ${isActive('/orders') ? 'active' : ''}`}>
                <span>My Demo Orders</span>
                <span className="mobile-pill">{orders.length}</span>
              </Link>
              <Link to="/cart" onClick={() => setMobileMenuOpen(false)} className="mobile-nav-item">
                <span>View Full Cart & Checkout</span>
                <span className="mobile-pill" style={{ background: 'var(--primary-text)', color: 'white' }}>₹{subtotal}</span>
              </Link>
            </nav>
          </div>
        )}
      </header>

      {/* Mobile Bottom Navigation Bar for Mobile-First experience */}
      <nav className="mobile-bottom-bar nav-mobile-only">
        <Link to="/" className={`bottom-bar-item ${isActive('/') ? 'active' : ''}`}>
          <Coffee size={20} />
          <span>Home</span>
        </Link>
        <Link to="/explore" className={`bottom-bar-item ${isActive('/explore') ? 'active' : ''}`}>
          <Search size={20} />
          <span>Explore</span>
        </Link>
        <button 
          className="bottom-bar-item bottom-bar-cart"
          onClick={openCart}
        >
          <div style={{ position: 'relative' }}>
            <ShoppingBag size={20} />
            {totalItemCount > 0 && <span className="cart-bubble-bottom">{totalItemCount}</span>}
          </div>
          <span>Cart (₹{subtotal})</span>
        </button>
        <Link to="/favorites" className={`bottom-bar-item ${isActive('/favorites') ? 'active' : ''}`}>
          <Heart size={20} />
          <span>Saved</span>
        </Link>
        <Link to="/orders" className={`bottom-bar-item ${isActive('/orders') ? 'active' : ''}`}>
          <PackageCheck size={20} />
          <span>Orders</span>
        </Link>
      </nav>
    </>
  );
}
