import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Coffee, 
  CupSoda, 
  Milk, 
  Citrus, 
  GlassWater, 
  Sparkles, 
  Zap, 
  Droplets, 
  Wine, 
  ShieldAlert,
  ChevronRight
} from 'lucide-react';

const ICON_MAP = {
  Coffee: Coffee,
  CupSoda: CupSoda,
  Milk: Milk,
  Citrus: Citrus,
  GlassWater: GlassWater,
  Sparkles: Sparkles,
  Zap: Zap,
  Droplets: Droplets,
  Wine: Wine
};

export default function CategoryCard({ category, onSelectRegulated }) {
  const navigate = useNavigate();
  const IconComponent = ICON_MAP[category.icon] || Coffee;
  const [imgError, setImgError] = useState(false);

  const handleClick = () => {
    if (category.isRegulated) {
      if (onSelectRegulated) {
        onSelectRegulated(category);
      }
      return;
    }
    navigate(`/explore?category=${category.id}`);
  };

  return (
    <button 
      type="button"
      className={`category-card ${category.isRegulated ? 'regulated-card' : ''}`}
      onClick={handleClick}
      id={`cat-${category.id}`}
    >
      <span className="cat-img-wrapper">
        {!imgError ? (
          <img 
            src={category.image} 
            alt={category.name} 
            className="cat-img" 
            loading="lazy"
            onError={() => setImgError(true)}
          />
        ) : (
          <span className="cat-img-fallback" style={{ backgroundColor: category.color }}>
            <IconComponent size={28} color="white" />
          </span>
        )}
        <span className="cat-overlay-gradient"></span>
        
        {/* Floating Category Icon */}
        <span className="cat-icon-badge" style={{ backgroundColor: category.color }}>
          <IconComponent size={16} color="white" />
        </span>

        {category.isRegulated && (
          <span className="regulated-pill-badge">
            <ShieldAlert size={11} /> Regulated
          </span>
        )}
      </span>

      <span className="cat-info">
        <span className="cat-title-row">
          <span className="cat-name">{category.name}</span>
          <ChevronRight size={14} className="cat-arrow" />
        </span>
        <span className="cat-tagline">{category.tagline}</span>
        <span className="cat-count-text">{category.itemCount}</span>
      </span>
    </button>
  );
}
