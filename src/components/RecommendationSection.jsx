import React, { useState } from 'react';
import { Sparkles, ArrowRight, Info } from 'lucide-react';
import { OCCASIONS, getRecommendationsByOccasion } from '../utils/recommendations';
import ProductCard from './ProductCard';
import { Link } from 'react-router-dom';

export default function RecommendationSection() {
  const [selectedOccasion, setSelectedOccasion] = useState(OCCASIONS[1].id); // Defaults to 'Studying'

  const activeOccasionMeta = OCCASIONS.find((o) => o.id === selectedOccasion) || OCCASIONS[0];
  const recommendedProducts = getRecommendationsByOccasion(selectedOccasion);

  return (
    <section className="recommendation-section" id="craving-matcher">
      <div className="container">
        
        {/* Section Header */}
        <div className="section-head-centered">
          <div className="section-eyebrow">
            <Sparkles size={16} color="#FF5722" />
            <span>Smart Beverage Discovery</span>
          </div>
          <h2 className="section-main-heading">
            What are you craving right now?
          </h2>
          <p className="section-sub-heading">
            Select your mood or occasion. Our rule-based recommendation engine instantly curates drinks tailored for caffeine, sweetness, focus, or hydration.
          </p>
        </div>

        {/* Occasion / Mood Pills Grid */}
        <div className="occasion-tabs-container">
          <div className="occasion-tabs-scroller">
            {OCCASIONS.map((occ) => {
              const isSelected = occ.id === selectedOccasion;
              return (
                <button
                  key={occ.id}
                  className={`occasion-tab-btn ${isSelected ? 'active' : ''}`}
                  onClick={() => setSelectedOccasion(occ.id)}
                  style={{
                    '--active-color': occ.badgeColor
                  }}
                  id={`mood-btn-${occ.id.toLowerCase().replace(/\s+/g, '-')}`}
                >
                  <span className="occasion-emoji">{occ.emoji}</span>
                  <span className="occasion-tab-label">{occ.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Active Occasion Logic & Explainer Card */}
        <div className="occasion-explainer-card">
          <div className="explainer-left">
            <span className="explainer-badge" style={{ backgroundColor: activeOccasionMeta.badgeColor }}>
              {activeOccasionMeta.emoji} {activeOccasionMeta.label}
            </span>
            <div className="explainer-text">
              <h4>{activeOccasionMeta.subtitle}</h4>
              <p>{activeOccasionMeta.rationale}</p>
            </div>
          </div>
          
          <div className="explainer-disclaimer">
            <Info size={14} color="#64748B" />
            <span>Rule-Based MVP Engine (No black-box AI — deterministic beverage pairing)</span>
          </div>
        </div>

        {/* Dynamic Products Grid for Current Occasion */}
        <div className="recommendation-products-grid">
          {recommendedProducts.slice(0, 4).map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>

        {/* Bottom CTA to explore all drinks matching this mood */}
        <div className="recommendation-bottom-cta">
          <Link 
            to={`/explore?mood=${encodeURIComponent(selectedOccasion)}`} 
            className="btn btn-secondary btn-sm"
          >
            <span>View all drinks for "{activeOccasionMeta.label}"</span>
            <ArrowRight size={15} />
          </Link>
        </div>

      </div>
    </section>
  );
}
