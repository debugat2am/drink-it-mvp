import React, { useState } from 'react';
import { X, Check, Clock, Search, Building2, GraduationCap, Briefcase } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { usePopup } from '../hooks/usePopup';
import { LOCATIONS } from '../data/locations';

export default function LocationModal() {
  const { 
    isLocationModalOpen, 
    setIsLocationModalOpen, 
    currentLocation, 
    setCurrentLocation,
    showToast 
  } = useCart();

  const [searchQuery, setSearchQuery] = useState('');

  const popupRef = usePopup(isLocationModalOpen, () => setIsLocationModalOpen(false));

  if (!isLocationModalOpen) return null;

  const filtered = LOCATIONS.filter((loc) => 
    loc.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    loc.type.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleSelectLocation = (loc) => {
    setCurrentLocation(loc);
    setIsLocationModalOpen(false);
    showToast(`Delivery location updated to: ${loc.name.split('—')[0]}`);
  };

  const getLocationIcon = (type) => {
    if (type.includes('Campus')) return <GraduationCap size={18} color="#FF5722" />;
    if (type.includes('Office')) return <Briefcase size={18} color="#0284C7" />;
    return <Building2 size={18} color="#8B5CF6" />;
  };

  return (
    <div className="modal-backdrop" onClick={() => setIsLocationModalOpen(false)}>
      <div 
        ref={popupRef}
        tabIndex={-1}
        className="modal-content location-modal"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-labelledby="location-modal-title"
      >
        <div className="modal-header">
          <div>
            <h3 id="location-modal-title" className="modal-title" style={{ fontSize: '1.25rem' }}>
              Select Delivery Location
            </h3>
            <p style={{ color: '#64748B', fontSize: '0.85rem' }}>
              Beverages delivered fresh to student dorms, library spots & tech desks
            </p>
          </div>
          <button 
            className="modal-close-btn"
            onClick={() => setIsLocationModalOpen(false)}
            aria-label="Close"
          >
            <X size={18} />
          </button>
        </div>

        {/* Search input */}
        <div className="location-search-box">
          <Search size={16} color="#64748B" />
          <input 
            type="text" 
            placeholder="Search campus, hostel block, or office tower..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="location-search-input"
            aria-label="Search delivery locations"
            data-autofocus
          />
        </div>

        {/* Location options list */}
        <div className="location-list">
          {filtered.map((loc) => {
            const isSelected = loc.id === currentLocation.id;
            return (
              <button 
                key={loc.id} 
                type="button"
                aria-pressed={isSelected}
                className={`location-card-item ${isSelected ? 'selected' : ''}`}
                onClick={() => handleSelectLocation(loc)}
              >
                <span className="location-item-icon">
                  {getLocationIcon(loc.type)}
                </span>

                <span className="location-item-info">
                  <span className="location-item-name-row">
                    <span className="location-item-title">{loc.name}</span>
                    {isSelected && (
                      <span className="location-active-tag">
                        <Check size={12} /> Active
                      </span>
                    )}
                  </span>
                  <span className="location-meta-row">
                    <span className="loc-type-tag">{loc.type}</span>
                    <span>•</span>
                    <span className="loc-eta">
                      <Clock size={11} style={{ display: 'inline', marginRight: '3px' }} />
                      ~{loc.estimate}
                    </span>
                    <span>•</span>
                    <span className="loc-dist">{loc.distance}</span>
                  </span>
                  <span className="loc-partner-preview">
                    Partners nearby: {loc.popularNearby}
                  </span>
                </span>
              </button>
            );
          })}
        </div>

        <div className="modal-footer-note">
          <span>📍 <strong>Hyper-Local Delivery:</strong> Drink It pairs you with the closest beverage hubs within 1.5km to preserve optimal drink temperature and carbonation fizz.</span>
        </div>
      </div>
    </div>
  );
}
