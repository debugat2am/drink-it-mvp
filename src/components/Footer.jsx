import React from 'react';
import { Link } from 'react-router-dom';
import { Coffee, ShieldAlert, Sparkles } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="footer-wrapper">
      <div className="container">
        
        {/* Startup Differentiation Banner */}
        <div className="footer-callout-card">
          <div className="callout-content">
            <span className="callout-tag">Beverage-First Quick-Commerce</span>
            <h3 className="callout-title">Not just groceries. Engineered for the perfect drink experience.</h3>
            <p className="callout-text">
              Drink It solves the temperature-leakage, flat soda, and lukewarm latte problem with insulated thermal delivery pods and direct café partnerships.
            </p>
          </div>
          <div className="callout-badges">
            <div className="callout-pill">☕ Partnered with Local Cafés</div>
            <div className="callout-pill">❄️ 100% Thermal Insulated Delivery</div>
            <div className="callout-pill">⚡ ~10–20 min Prototype Speed</div>
          </div>
        </div>

        {/* Main Footer Links Grid */}
        <div className="footer-grid">
          
          {/* Brand Col */}
          <div className="footer-col brand-col">
            <div className="brand-logo" style={{ marginBottom: '12px' }}>
              <div className="brand-icon-wrapper">
                <Coffee size={20} className="brand-cup-icon" />
              </div>
              <div className="brand-text-col">
                <div className="brand-title">Drink<span className="brand-title-accent">It</span></div>
                <span className="brand-tagline">Your Craving. Delivered.</span>
              </div>
            </div>
            <p className="footer-desc">
              Beverage-first quick-commerce platform delivering coffee, teas, juices, shakes, and coolers when you need them most.
            </p>
            <div className="footer-startup-note">
              <Sparkles size={14} color="#FF9800" />
              <span>Developed for <strong>FFE Entrepreneurship Program 2026</strong> (Assignment 3 MVP)</span>
            </div>
          </div>

          {/* Quick Links */}
          <div className="footer-col">
            <h4 className="footer-heading">Platform</h4>
            <ul className="footer-links">
              <li><Link to="/">Home</Link></li>
              <li><Link to="/explore">Explore Drinks</Link></li>
              <li><Link to="/favorites">Saved Favorites</Link></li>
              <li><Link to="/orders">My Orders (Mock)</Link></li>
              <li><Link to="/cart">Cart & Checkout</Link></li>
            </ul>
          </div>

          {/* Categories */}
          <div className="footer-col">
            <h4 className="footer-heading">Popular Categories</h4>
            <ul className="footer-links">
              <li><Link to="/explore?category=coffee">Specialty Coffee</Link></li>
              <li><Link to="/explore?category=shakes">Gourmet Shakes</Link></li>
              <li><Link to="/explore?category=juices">Cold Pressed Juices</Link></li>
              <li><Link to="/explore?category=energy-drinks">Energy Boosters</Link></li>
              <li><Link to="/explore?category=mocktails">Craft Mocktails</Link></li>
            </ul>
          </div>

          {/* About / Startup Info */}
          <div className="footer-col">
            <h4 className="footer-heading">Entrepreneurship</h4>
            <ul className="footer-links">
              <li><Link to="/" state={{ scrollTo: 'how-it-works' }}>How It Works</Link></li>
              <li><Link to="/" state={{ scrollTo: 'why-drinkit' }}>Startup Differentiation</Link></li>
              <li><Link to="/" state={{ scrollTo: 'pitch-highlights' }}>FFE Pitch Highlights</Link></li>
              <li><Link to="/" state={{ scrollTo: 'future-scope' }}>Future Roadmap 2026</Link></li>
              <li><span style={{ fontSize: '0.82rem', color: '#94A3B8' }}>Contact: student.founder@drinkit.demo</span></li>
            </ul>
          </div>

        </div>

        {/* Regulated Policy & Legal Disclaimer */}
        <div className="footer-disclaimer-box">
          <ShieldAlert size={18} color="#F59E0B" style={{ flexShrink: 0, marginTop: '2px' }} />
          <div className="disclaimer-text">
            <strong>Prototype & Regulatory Notice:</strong> Drink It is an academic MVP prototype created for the FFE Entrepreneurship Program 2026. 
            All orders, transactions, stores, and delivery times are mock simulations for demonstration purposes. 
            Craft and adult beverages are shown strictly as a future regulated category concept, available only where legally permitted and through licensed partners. No actual alcohol sales or deliveries occur on this platform.
          </div>
        </div>

        {/* Bottom copyright bar */}
        <div className="footer-bottom-bar">
          <div>
            © {new Date().getFullYear()} Drink It MVP. Built with passion for FFE Entrepreneurship Program 2026.
          </div>
          <div className="footer-mini-links">
            <span>Prototype</span>
            <span>•</span>
            <span>Student Entrepreneurship</span>
            <span>•</span>
            <span>Zero Real Payments</span>
          </div>
        </div>

        {/* Credits required by the photos' licences */}
        <p className="footer-photo-credit">
          Red Bull photo by <a href="https://commons.wikimedia.org/wiki/File:Red_Bull_Energy_Drink,_Dongguan,_China_1_May_2024.jpg" target="_blank" rel="noreferrer">メイド理世</a>,{' '}
          <a href="https://creativecommons.org/licenses/by-sa/4.0/" target="_blank" rel="noreferrer">CC BY-SA 4.0</a>.{' '}
          Coconut water photo by <a href="https://commons.wikimedia.org/wiki/File:Buko_drink_(Philippines).jpg" target="_blank" rel="noreferrer">Sean Bonus</a>,{' '}
          <a href="https://creativecommons.org/licenses/by/2.0/" target="_blank" rel="noreferrer">CC BY 2.0</a>.{' '}
          Masala chai photo by <a href="https://commons.wikimedia.org/wiki/File:Masala_Tea_-_2.jpg" target="_blank" rel="noreferrer">Sarkar Sayantan</a>,{' '}
          <a href="https://creativecommons.org/licenses/by-sa/4.0/" target="_blank" rel="noreferrer">CC BY-SA 4.0</a>.{' '}
          Blue fizz photo by <a href="https://commons.wikimedia.org/wiki/File:Blue_Lagoon,_Le_Splendid_DAX_(_FRANCE_).jpg" target="_blank" rel="noreferrer">Le splendid</a>,{' '}
          <a href="https://creativecommons.org/licenses/by-sa/4.0/" target="_blank" rel="noreferrer">CC BY-SA 4.0</a>.{' '}
          All resized; the last two are also cropped.
        </p>

      </div>
    </footer>
  );
}
