import React, { useEffect, useMemo, useState } from 'react';
import { useLocation, useNavigationType, useSearchParams } from 'react-router-dom';
import { 
  Search, 
  SlidersHorizontal, 
  X, 
  RotateCcw, 
  Sparkles, 
  Filter 
} from 'lucide-react';
import { PRODUCTS } from '../data/products';
import { CATEGORIES } from '../data/categories';
import { OCCASIONS } from '../utils/recommendations';
import ProductCard from '../components/ProductCard';
import { usePopup } from '../hooks/usePopup';

const CATEGORY_NAMES = Object.fromEntries(CATEGORIES.map((cat) => [cat.id, cat.name]));

// Lowercase and remove accents, so "frappe" matches "Frappé"
const normalizeText = (text) => text.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase();

const getSearchText = (product) => normalizeText(
  [product.name, product.store, CATEGORY_NAMES[product.category], product.description, ...product.tags].join(' ')
);

// Links to Explore set the filters, so start fresh on every navigation. Reset is
// the exception: it only cleans up the URL, so it keeps the current catalog.
export default function Explore() {
  const location = useLocation();
  // Going Back to a page that was reset is a POP, and should start fresh
  const isReset = useNavigationType() === 'REPLACE' && location.state?.isReset;
  // Pages reached by editing the address all share one key, so add the search
  const address = location.key + location.search;
  const [catalog, setCatalog] = useState({ address, id: 0 });

  if (address !== catalog.address) {
    setCatalog({ address, id: isReset ? catalog.id : catalog.id + 1 });
  }
  return <ExploreCatalog key={catalog.id} />;
}

function ExploreCatalog() {
  const [searchParams, setSearchParams] = useSearchParams();

  // Read initial query params
  const categoryParam = searchParams.get('category') || 'all';
  const searchParam = searchParams.get('search') || '';
  const moodParam = searchParams.get('mood') || 'all';

  // State
  const [searchQuery, setSearchQuery] = useState(searchParam);
  const [selectedCategory, setSelectedCategory] = useState(categoryParam);
  const [selectedMood, setSelectedMood] = useState(moodParam);
  const [bestsellersOnly, setBestsellersOnly] = useState(searchParams.get('filter') === 'bestseller');
  const [selectedRating, setSelectedRating] = useState('all'); // 'all', '4.5', '4.7'
  const [maxDeliveryTime, setMaxDeliveryTime] = useState('all'); // 'all', '12', '15'
  const [maxPrice, setMaxPrice] = useState(250); // Slider up to 250
  const [sortBy, setSortBy] = useState('recommended'); // 'recommended', 'price-asc', 'price-desc', 'rating', 'fastest'
  const [isMobileFilterOpen, setIsMobileFilterOpen] = useState(false);

  const filtersRef = usePopup(isMobileFilterOpen, () => setIsMobileFilterOpen(false));

  // From 992px the filters are a sidebar, not a popup (e.g. after rotating a tablet)
  useEffect(() => {
    const sidebarQuery = window.matchMedia('(min-width: 992px)');
    const closePopup = () => setIsMobileFilterOpen(false);
    sidebarQuery.addEventListener('change', closePopup);
    return () => sidebarQuery.removeEventListener('change', closePopup);
  }, []);

  // Filtering & Sorting logic
  const filteredProducts = useMemo(() => {
    // Every word must match, in any order
    const searchWords = normalizeText(searchQuery).split(/\s+/).filter(Boolean);
    return PRODUCTS.filter((product) => {
      // 1. Text Search matching
      const searchText = getSearchText(product);
      if (!searchWords.every((word) => searchText.includes(word))) return false;

      // 2. Category filter
      if (selectedCategory !== 'all') {
        if (product.category !== selectedCategory) return false;
      }

      // 3. Mood / Occasion filter
      if (selectedMood !== 'all') {
        if (!product.occasions || !product.occasions.includes(selectedMood)) return false;
      }

      // 4. Bestseller filter
      if (bestsellersOnly) {
        if (!product.tags || !product.tags.includes('Bestseller')) return false;
      }

      // 5. Rating filter
      if (selectedRating !== 'all') {
        const minRating = parseFloat(selectedRating);
        if (product.rating < minRating) return false;
      }

      // 6. Delivery time filter
      if (maxDeliveryTime !== 'all') {
        const maxTime = parseInt(maxDeliveryTime, 10);
        if (product.deliveryTime > maxTime) return false;
      }

      // 7. Max price filter
      if (product.price > maxPrice) return false;

      return true;
    }).sort((a, b) => {
      if (sortBy === 'price-asc') return a.price - b.price;
      if (sortBy === 'price-desc') return b.price - a.price;
      if (sortBy === 'rating') return b.rating - a.rating;
      if (sortBy === 'fastest') return a.deliveryTime - b.deliveryTime;
      // Default: recommended / popularity
      return b.reviews - a.reviews;
    });
  }, [searchQuery, selectedCategory, selectedMood, selectedRating, maxDeliveryTime, maxPrice, sortBy, bestsellersOnly]);

  const resetAllFilters = () => {
    setSearchQuery('');
    setSelectedCategory('all');
    setSelectedMood('all');
    setBestsellersOnly(false);
    setSelectedRating('all');
    setMaxDeliveryTime('all');
    setMaxPrice(250);
    setSortBy('recommended');
    const clearUrl = () => setSearchParams({}, { replace: true, state: { isReset: true } });
    if (isMobileFilterOpen) {
      // Closing the panel steps back in history. Clear the URL after that, or
      // the panel's entry becomes a second copy of this page.
      window.addEventListener('popstate', clearUrl, { once: true });
      setIsMobileFilterOpen(false);
    } else {
      clearUrl();
    }
  };

  const hasActiveFilters = 
    searchQuery !== '' || 
    selectedCategory !== 'all' || 
    selectedMood !== 'all' || 
    bestsellersOnly || 
    selectedRating !== 'all' || 
    maxDeliveryTime !== 'all' || 
    maxPrice < 250 || 
    sortBy !== 'recommended';

  return (
    <div className="explore-page">
      <div className="container">
        
        {/* Page Top Header */}
        <div className="explore-header-row">
          <div>
            <h1 className="page-main-heading">Explore Beverages</h1>
            <p className="page-sub-heading">
              Browse 20+ craft coffees, shakes, fresh juices, and coolers dispatched from nearby partner cafés.
            </p>
          </div>

          {/* Search Box on Header */}
          <div className="explore-search-container">
            <Search size={18} color="#94A3B8" />
            <input 
              type="text" 
              placeholder="Search drinks, ingredients, or cafés..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="explore-search-input"
              id="explore-search-input"
              aria-label="Search drinks"
            />
            {searchQuery && (
              <button 
                className="explore-search-clear" 
                onClick={() => setSearchQuery('')}
                aria-label="Clear search"
              >
                <X size={15} />
              </button>
            )}
          </div>
        </div>

        {/* Category Horizontal Quick-Filter Chips */}
        <div className="category-chips-scroller">
          <button 
            className={`cat-chip-btn ${selectedCategory === 'all' ? 'active' : ''}`}
            onClick={() => setSelectedCategory('all')}
          >
            All Drinks ({PRODUCTS.length})
          </button>
          {CATEGORIES.filter((c) => !c.isRegulated).map((cat) => (
            <button 
              key={cat.id}
              className={`cat-chip-btn ${selectedCategory === cat.id ? 'active' : ''}`}
              onClick={() => setSelectedCategory(cat.id)}
            >
              {cat.name}
            </button>
          ))}
        </div>

        {/* Main Catalog Layout: Sidebar Filters + Products Grid */}
        <div className="catalog-layout">
          
          {/* Desktop Filter Sidebar */}
          <aside ref={filtersRef} tabIndex={-1} className={`filters-sidebar ${isMobileFilterOpen ? 'mobile-visible' : ''}`}>
            <div className="filters-sidebar-header">
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <SlidersHorizontal size={18} color="#FF5722" />
                <h3 className="filters-sidebar-title">Filters</h3>
              </div>
              
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                {hasActiveFilters && (
                  <button className="reset-filter-btn" onClick={resetAllFilters}>
                    <RotateCcw size={12} />
                    Reset
                  </button>
                )}
                <button 
                  className="hide-with-filter-sidebar modal-close-btn"
                  aria-label="Close filters"
                  onClick={() => setIsMobileFilterOpen(false)}
                >
                  <X size={18} />
                </button>
              </div>
            </div>

            {/* Filter Group: Occasion / Mood */}
            <div className="filter-group">
              <label className="filter-group-label">Craving / Occasion</label>
              <select 
                value={selectedMood} 
                onChange={(e) => setSelectedMood(e.target.value)}
                className="filter-select"
                id="filter-mood-select"
                aria-label="Craving or occasion"
              >
                <option value="all">Any Occasion / Mood</option>
                {OCCASIONS.map((occ) => (
                  <option key={occ.id} value={occ.id}>
                    {occ.label}
                  </option>
                ))}
              </select>
            </div>

            {/* Filter Group: Bestsellers */}
            <div className="filter-group">
              <label className="filter-checkbox-label">
                <input
                  type="checkbox"
                  checked={bestsellersOnly}
                  onChange={(e) => setBestsellersOnly(e.target.checked)}
                />
                Bestsellers only
              </label>
            </div>

            {/* Filter Group: Maximum Price Slider */}
            <div className="filter-group">
              <div className="filter-label-row">
                <label className="filter-group-label">Max Price</label>
                <span className="filter-value-badge">₹{maxPrice}</span>
              </div>
              <input 
                type="range" 
                min="60" 
                max="250" 
                step="10"
                value={maxPrice} 
                onChange={(e) => setMaxPrice(parseInt(e.target.value, 10))}
                className="filter-range-input"
                id="filter-price-range"
                aria-label="Maximum price"
              />
              <div className="range-bounds-row">
                <span>₹60</span>
                <span>₹150</span>
                <span>₹250</span>
              </div>
            </div>

            {/* Filter Group: Rating */}
            <div className="filter-group">
              <label className="filter-group-label">Minimum Rating</label>
              <div className="filter-pill-grid">
                {[
                  { id: 'all', label: 'All' },
                  { id: '4.5', label: '4.5★+' },
                  { id: '4.8', label: '4.8★+' }
                ].map((item) => (
                  <button 
                    key={item.id}
                    className={`filter-pill-btn ${selectedRating === item.id ? 'active' : ''}`}
                    onClick={() => setSelectedRating(item.id)}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Filter Group: Delivery Speed */}
            <div className="filter-group">
              <label className="filter-group-label">Fastest Delivery</label>
              <div className="filter-pill-grid">
                {[
                  { id: 'all', label: 'Any speed' },
                  { id: '12', label: '≤ 12 mins' },
                  { id: '15', label: '≤ 15 mins' }
                ].map((item) => (
                  <button 
                    key={item.id}
                    className={`filter-pill-btn ${maxDeliveryTime === item.id ? 'active' : ''}`}
                    onClick={() => setMaxDeliveryTime(item.id)}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Thermal Delivery Note */}
            <div className="sidebar-info-card">
              <Sparkles size={16} color="#FF9800" />
              <div>
                <strong>Insulated Thermal Pods</strong>
                <p>Every beverage is packed in a temperature-controlled seal to prevent warming or spills.</p>
              </div>
            </div>

          </aside>

          {/* Products Content Area */}
          <div className="catalog-products-col">
            
            {/* Control Bar: Result Count + Mobile Filter Button + Sort Select */}
            <div className="catalog-controls-bar">
              <div className="results-count-text">
                Showing <strong>{filteredProducts.length}</strong> {filteredProducts.length === 1 ? 'beverage' : 'beverages'}
                {bestsellersOnly && (
                  <span className="results-filter-tag">Bestsellers</span>
                )}
                {selectedCategory !== 'all' && (
                  <span className="results-filter-tag">in {CATEGORY_NAMES[selectedCategory] ?? selectedCategory}</span>
                )}
                {selectedMood !== 'all' && (
                  <span className="results-filter-tag">for {selectedMood}</span>
                )}
              </div>

              <div className="controls-right-actions">
                {/* Mobile Filter Toggle */}
                <button 
                  className="btn btn-secondary btn-sm hide-with-filter-sidebar mobile-filter-trigger"
                  onClick={() => setIsMobileFilterOpen(true)}
                  aria-label="Open filter settings"
                >
                  <Filter size={14} />
                  <span>Filters {hasActiveFilters && '•'}</span>
                </button>

                {/* Sort Dropdown */}
                <div className="sort-dropdown-wrapper">
                  <label htmlFor="catalog-sort" className="sort-label hide-on-mobile">Sort by:</label>
                  <select 
                    id="catalog-sort"
                    aria-label="Sort drinks"
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value)}
                    className="sort-select"
                  >
                    <option value="recommended">Recommended (Most Popular)</option>
                    <option value="price-asc">Price: Low to High</option>
                    <option value="price-desc">Price: High to Low</option>
                    <option value="rating">Top Rated (Stars)</option>
                    <option value="fastest">Fastest Delivery (Mins)</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Products Grid */}
            {filteredProducts.length > 0 ? (
              <div className="products-grid">
                {filteredProducts.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            ) : (
              <div className="catalog-empty-card">
                <div className="empty-catalog-icon">
                  <Search size={45} color="#64748B" aria-hidden="true" />
                </div>
                <h3>No beverages matched your filters</h3>
                <p>
                  Try clearing your search term, adjusting your price slider, or selecting "All Drinks".
                </p>
                <button className="btn btn-primary" onClick={resetAllFilters}>
                  Clear All Filters
                </button>
              </div>
            )}

          </div>

        </div>

      </div>
    </div>
  );
}
