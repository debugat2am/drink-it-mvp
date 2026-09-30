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
    <div 
      className={`category-card ${category.isRegulated ? 'regulated-card' : ''}`}
      onClick={handleClick}
      id={`cat-${category.id}`}
    >
      <div className="cat-img-wrapper">
        {!imgError ? (
          <img 
            src={category.image} 
            alt={category.name} 
            className="cat-img" 
            loading="lazy"
            onError={() => setImgError(true)}
          />
        ) : (
          <div className="cat-img-fallback" style={{ backgroundColor: category.color }}>
            <IconComponent size={28} color="white" />
          </div>
        )}
        <div className="cat-overlay-gradient"></div>
        
        {/* Floating Category Icon */}
        <div className="cat-icon-badge" style={{ backgroundColor: category.color }}>
          <IconComponent size={16} color="white" />
        </div>

        {category.isRegulated && (
          <span className="regulated-pill-badge">
            <ShieldAlert size={11} /> Regulated
          </span>
        )}
      </div>

      <div className="cat-info">
        <div className="cat-title-row">
          <h4 className="cat-name">{category.name}</h4>
          <ChevronRight size={14} className="cat-arrow" />
        </div>
        <p className="cat-tagline">{category.tagline}</p>
        <span className="cat-count-text">{category.itemCount}</span>
      </div>
    </div>
  );
}
