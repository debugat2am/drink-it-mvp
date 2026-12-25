import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Sparkles,
  Search,
  MapPin,
  Clock,
  ArrowRight,
  Flame,
  Coffee,
  Zap,
  ThermometerSnowflake,
  ShieldAlert,
  X
} from 'lucide-react';
import { CATEGORIES } from '../data/categories';
import { PRODUCTS } from '../data/products';
import { ROADMAP } from '../data/roadmap';
import { useCart } from '../context/CartContext';
import { usePopup } from '../hooks/usePopup';
import ImageWithFallback from '../components/ImageWithFallback';
import CategoryCard from '../components/CategoryCard';
import ProductCard from '../components/ProductCard';
import RecommendationSection from '../components/RecommendationSection';

export default function Home() {
  const navigate = useNavigate();
  const { currentLocation, setIsLocationModalOpen } = useCart();
  const [heroSearch, setHeroSearch] = useState('');
  const [regulatedModalInfo, setRegulatedModalInfo] = useState(null);

  const regulatedPopupRef = usePopup(regulatedModalInfo !== null, () => setRegulatedModalInfo(null));

  const bestsellers = PRODUCTS.filter((p) => p.tags && p.tags.includes('Bestseller')).slice(0, 4);

  const handleHeroSearchSubmit = (e) => {
    e.preventDefault();
    if (heroSearch.trim()) {
      navigate(`/explore?search=${encodeURIComponent(heroSearch.trim())}`);
    } else {
      navigate('/explore');
    }
  };

  return (
    <div className="home-page">
      
      {/* 1. HERO SECTION */}
      <section className="hero-section">
        <div className="container">
          <div className="hero-grid">
            
            {/* Hero Left Content */}
            <div className="hero-content">
              
              {/* Delivery ETA Badge */}
              <div className="hero-eta-pill">
                <span className="eta-dot"></span>
                <Clock size={14} color="#FF5722" />
                <span className="eta-text">Estimated Delivery in ~10–20 min</span>
                <span className="eta-subnote">(Prototype Estimate)</span>
              </div>

              {/* Startup Tagline & Headline */}
              <div className="hero-brand-tagline">Drink It • Your Craving. Delivered.</div>
              <h1 className="hero-main-title">
                Discover the drink you want, <span className="highlight-text">from nearby.</span>
              </h1>
              
              <p className="hero-description">
                The beverage-first quick-commerce platform built for college campuses, dorms, and busy office desks. 
                Get iced cold brews, thick shakes, hot chai, and hydration boosters dispatched from nearby partner cafés in minutes.
              </p>

              {/* Working Search Bar */}
              <form onSubmit={handleHeroSearchSubmit} className="hero-search-form">
                <div className="hero-search-input-box">
                  <Search size={20} color="#94A3B8" />
                  <input 
                    type="text" 
                    placeholder="Search cold brew, matcha, mango shake, energy drinks..."
                    value={heroSearch}
                    onChange={(e) => setHeroSearch(e.target.value)}
                    className="hero-search-input"
                    id="hero-search-input"
                    aria-label="Search drinks"
                  />
                </div>
                <button type="submit" className="btn btn-primary hero-search-btn" id="hero-search-submit">
                  <span>Find Drink</span>
                  <ArrowRight size={16} />
                </button>
              </form>

              {/* Hero Action CTAs */}
              <div className="hero-cta-group">
                <Link to="/explore" className="btn btn-primary btn-lg" id="hero-explore-cta">
                  <span>Explore Drinks</span>
                  <ArrowRight size={18} />
                </Link>
                <Link to="/" state={{ scrollTo: 'craving-matcher' }} className="btn btn-secondary btn-lg" id="hero-craving-cta">
                  <Sparkles size={18} color="#FF5722" />
                  <span>What Are You Craving?</span>
                </Link>
              </div>

              {/* Current Location Quick Info */}
              <button type="button" className="hero-location-preview" onClick={() => setIsLocationModalOpen(true)}>
                <MapPin size={16} color="#FF5722" />
                <span>Delivering to <strong>{currentLocation.name}</strong></span>
                <span className="change-loc-text">Change location</span>
              </button>

            </div>

            {/* Hero Right Visuals: Interactive Startup Beverage Mockup */}
            <div className="hero-visual">
              <div className="hero-visual-card">
                <div className="hero-image-container">
                  <ImageWithFallback 
                    src="https://images.unsplash.com/photo-1517701604599-bb29b565090c?auto=format&fit=crop&w=800&q=80" 
                    alt="Artisan Cold Brew" 
                    className="hero-main-drink-img"
                  />
                  <div className="hero-badge-overlay">
                    <span className="hero-temp-badge">Chilled to 4°C</span>
                    <span className="hero-speed-badge">12 min dispatch</span>
                  </div>
                </div>

                <div className="hero-card-floating-pill floating-pill-1">
                  <div className="pill-icon-box" style={{ background: '#FFF1F2' }}>
                    <Coffee size={18} color="#E11D48" aria-hidden="true" />
                  </div>
                  <div>
                    <div style={{ fontWeight: 700, fontSize: '0.85rem' }}>Cafe Brew Co.</div>
                    <div style={{ fontSize: '0.72rem', color: '#64748B' }}>16-hr Slow Cold Brew</div>
                  </div>
                </div>

                <div className="hero-card-floating-pill floating-pill-2">
                  <div className="pill-icon-box" style={{ background: '#FEF3C7' }}>
                    <Zap size={18} color="#D97706" aria-hidden="true" />
                  </div>
                  <div>
                    <div style={{ fontWeight: 700, fontSize: '0.85rem' }}>Exam Cram Rescue</div>
                    <div style={{ fontSize: '0.72rem', color: '#047857', fontWeight: 600 }}>Zero Spills Guaranteed</div>
                  </div>
                </div>

              </div>
            </div>

          </div>

          {/* Quick Metrics Bar */}
          <div className="hero-stats-row">
            <div className="stat-col">
              <div className="stat-number">~10–20m</div>
              <div className="stat-label">Estimated Delivery</div>
            </div>
            <div className="stat-divider"></div>
            <div className="stat-col">
              <div className="stat-number">20+</div>
              <div className="stat-label">Specialty Beverages</div>
            </div>
            <div className="stat-divider"></div>
            <div className="stat-col">
              <div className="stat-number">5+</div>
              <div className="stat-label">Partner Cafés Nearby</div>
            </div>
            <div className="stat-divider"></div>
            <div className="stat-col">
              <div className="stat-number">100%</div>
              <div className="stat-label">Insulated Spill-Proof Pods</div>
            </div>
          </div>

        </div>
      </section>

      {/* 2. CATEGORY SECTION */}
      <section className="categories-section" id="categories-section">
        <div className="container">
          <div className="section-head-between">
            <div>
              <span className="section-eyebrow">A Drink For Every Thirst</span>
              <h2 className="section-main-heading">Explore by Category</h2>
              <p className="section-sub-heading">
                Browse our curated beverage catalog from freshly brewed espresso to detox juices and chilled fizz.
              </p>
            </div>
            <Link to="/explore" className="btn btn-secondary btn-sm hide-on-mobile">
              <span>View All 20+ Drinks</span>
              <ArrowRight size={14} />
            </Link>
          </div>

          <div className="categories-grid">
            {CATEGORIES.map((cat) => (
              <CategoryCard 
                key={cat.id} 
                category={cat} 
                onSelectRegulated={(regulatedCat) => setRegulatedModalInfo(regulatedCat)}
              />
            ))}
          </div>
        </div>
      </section>

      {/* 3. SMART RECOMMENDATION ENGINE ("What are you craving?") */}
      <RecommendationSection />

      {/* 4. BESTSELLERS SECTION */}
      <section className="bestsellers-section">
        <div className="container">
          <div className="section-head-between">
            <div>
              <span className="section-eyebrow">
                <Flame size={14} color="#E11D48" /> Trending on Campus
              </span>
              <h2 className="section-main-heading">Most Ordered This Week</h2>
              <p className="section-sub-heading">
                The top-rated beverages college students and young professionals order for daily recharges.
              </p>
            </div>
            <Link to="/explore?filter=bestseller" className="btn btn-secondary btn-sm">
              <span>Explore Bestsellers</span>
              <ArrowRight size={14} />
            </Link>
          </div>

          <div className="products-grid">
            {bestsellers.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </div>
      </section>

      {/* 5. STARTUP DIFFERENTIATION: "Why Drink It?" */}
      <section className="differentiation-section" id="why-drinkit">
        <div className="container">
          <div className="section-head-centered">
            <span className="section-eyebrow">The Startup Advantage</span>
            <h2 className="section-main-heading">
              Why Drink It is NOT Just Another Food App
            </h2>
            <p className="section-sub-heading">
              Generic quick-commerce apps deliver lukewarm drinks spilled in plastic bags alongside groceries. 
              Drink It is re-engineering beverage delivery from the ground up.
            </p>
          </div>

          <div className="diff-cards-grid">
            <div className="diff-card">
              <div className="diff-icon-box" style={{ background: '#EEF2FF', color: '#4F46E5' }}>
                <ThermometerSnowflake size={26} />
              </div>
              <h3 className="diff-title">Thermal Packaging Guarantee</h3>
              <p className="diff-desc">
                Cold drinks arrive below 5°C with mountain ice intact; hot artisan teas and lattes arrive piping hot in thermal insulation flasks.
              </p>
            </div>

            <div className="diff-card">
              <div className="diff-icon-box" style={{ background: '#FFF1F2', color: '#E11D48' }}>
                <Sparkles size={26} />
              </div>
              <h3 className="diff-title">Occasion & Craving Matcher</h3>
              <p className="diff-desc">
                Need deep focus for an exam? Need hydration after gym? Our rule engine matches the exact caffeine and nutrient profile you need.
              </p>
            </div>

            <div className="diff-card">
              <div className="diff-icon-box" style={{ background: '#ECFDF5', color: '#059669' }}>
                <Coffee size={26} />
              </div>
              <h3 className="diff-title">Café-Grade Partnerships</h3>
              <p className="diff-desc">
                We partner directly with specialty local roasters, juice pressers, and artisanal tea houses within a 1.5km hyper-local radius.
              </p>
            </div>

            <div className="diff-card">
              <div className="diff-icon-box" style={{ background: '#FFFBEB', color: '#D97706' }}>
                <Zap size={26} />
              </div>
              <h3 className="diff-title">Zero Minimum Order Friction</h3>
              <p className="diff-desc">
                Craving just one ₹99 mint lemonade during a lecture? No need to buy ₹500 worth of groceries just to get your drink.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 6. HOW IT WORKS (1. Discover, 2. Personalize, 3. Order, 4. Enjoy) */}
      <section className="how-it-works-section" id="how-it-works">
        <div className="container">
          <div className="section-head-centered">
            <span className="section-eyebrow">Simplicity in 4 Steps</span>
            <h2 className="section-main-heading">How Drink It Works</h2>
            <p className="section-sub-heading">
              From feeling the craving to taking your first refreshing sip in ~10–20 minutes.
            </p>
          </div>

          <div className="steps-flow-grid">
            <div className="step-card">
              <div className="step-number-badge">1</div>
              <h4 className="step-title">1. Discover</h4>
              <p className="step-desc">
                Browse nearby cafés or use the "What are you craving?" mood selector to discover your ideal beverage.
              </p>
            </div>

            <div className="step-card">
              <div className="step-number-badge">2</div>
              <h4 className="step-title">2. Personalize</h4>
              <p className="step-desc">
                Customize ice level, sweetness intensity, and serving sizes to fit your exact preference.
              </p>
            </div>

            <div className="step-card">
              <div className="step-number-badge">3</div>
              <h4 className="step-title">3. Order</h4>
              <p className="step-desc">
                Choose your hostel block or office floor, pick your payment mode, and place your order in 30 seconds.
              </p>
            </div>

            <div className="step-card">
              <div className="step-number-badge">4</div>
              <h4 className="step-title">4. Enjoy</h4>
              <p className="step-desc">
                Track your thermal-sealed insulated drink pod live from barista preparation straight to your hands.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 7. ENTREPRENEURSHIP PROGRAM EVALUATOR NOTICE CARD */}
      <section className="evaluator-card-section" id="pitch-highlights">
        <div className="container">
          <div className="evaluator-box">
            <div className="evaluator-badge-row">
              <span className="prototype-badge" style={{ background: '#4F46E5', color: '#FFFFFF' }}>
                FFE Entrepreneurship Program 2026
              </span>
              <span style={{ fontSize: '0.8rem', color: '#CBD5E1' }}>
                Founder Prototype Brief • Assignment 3 Submission
              </span>
            </div>

            <h3 className="evaluator-title">
              Evaluator Quick-Test Guide
            </h3>
            <p className="evaluator-text">
              This interactive MVP contains a complete end-to-end beverage discovery, customization, cart, demo checkout, and order tracking flow. 
              No real bank accounts, paid APIs, or real delivery personnel are required.
            </p>

            <div className="evaluator-actions-row">
              <Link to="/explore" className="btn btn-primary btn-sm">
                Test Catalog & Filters
              </Link>
              <Link to="/orders" className="btn btn-secondary btn-sm">
                View Simulated Order Tracker
              </Link>
              <button 
                className="btn btn-secondary btn-sm"
                onClick={() => setIsLocationModalOpen(true)}
              >
                Change Campus Location
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 8. FUTURE ROADMAP */}
      <section className="how-it-works-section" id="future-scope">
        <div className="container">
          <div className="section-head-centered">
            <span className="section-eyebrow">What Comes Next</span>
            <h2 className="section-main-heading">Future Roadmap</h2>
            <p className="section-sub-heading">
              Planned beyond this prototype. None of these are available yet.
            </p>
          </div>

          <div className="roadmap-grid">
            {ROADMAP.map((item) => (
              <div key={item.title} className="diff-card">
                <h3 className="diff-title">{item.title}</h3>
                <p className="diff-desc">{item.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Regulated Category Modal */}
      {regulatedModalInfo && (
        <div className="modal-backdrop" onClick={() => setRegulatedModalInfo(null)}>
          <div ref={regulatedPopupRef} tabIndex={-1} role="dialog" aria-modal="true" aria-label={regulatedModalInfo.name} className="modal-content" style={{ maxWidth: '520px' }} onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <ShieldAlert size={22} color="#F59E0B" />
                <h3 className="modal-title">{regulatedModalInfo.name}</h3>
              </div>
              <button className="modal-close-btn" onClick={() => setRegulatedModalInfo(null)}>
                <X size={18} />
              </button>
            </div>

            <div style={{ padding: '16px 0', fontSize: '0.92rem', color: '#475569', lineHeight: 1.6 }}>
              <div style={{ 
                background: '#FEF3C7', 
                border: '1px solid #FCD34D', 
                borderRadius: '12px', 
                padding: '14px', 
                color: '#92400E',
                marginBottom: '16px',
                fontWeight: 500
              }}>
                <strong>Regulatory & Legal Notice:</strong> {regulatedModalInfo.notice}
              </div>
              <p>
                In future planned production phases, craft and adult brews will only be accessible in certified jurisdictions through government-licensed retailers with mandatory digital age-verification (KYC) at checkout and physical ID verification at delivery handover.
              </p>
              <p style={{ marginTop: '10px' }}>
                For this student MVP prototype, this category is disabled from checkout to comply with university policies and ethical guidelines.
              </p>
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '14px' }}>
              <button className="btn btn-primary btn-sm" onClick={() => setRegulatedModalInfo(null)}>
                Understood
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
