import React from 'react';

export default class ErrorBoundary extends React.Component {
  state = { hasError: false };

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  handleReset = () => {
    try {
      Object.keys(localStorage)
        .filter((key) => key.startsWith('drinkit_'))
        .forEach((key) => localStorage.removeItem(key));
    } catch {
      // Storage is blocked, so there is nothing to clear
    }
    window.location.reload();
  };

  render() {
    if (!this.state.hasError) return this.props.children;

    return (
      <div className="container" style={{ padding: '80px 16px' }} role="alert">
        <div className="empty-cart-card" style={{ maxWidth: '520px', margin: '0 auto' }}>
          <h2>Something went wrong</h2>
          <p>
            Try reloading the page. If that doesn't help, clear the saved data. This removes
            your cart, favorites and demo orders from this browser.
          </p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px', justifyContent: 'center' }}>
            <button className="btn btn-primary" onClick={() => window.location.reload()}>
              Reload page
            </button>
            <button className="btn btn-secondary" onClick={this.handleReset}>
              Clear saved data
            </button>
          </div>
        </div>
      </div>
    );
  }
}
