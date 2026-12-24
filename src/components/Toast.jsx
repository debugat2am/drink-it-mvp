import React from 'react';
import { useCart } from '../context/CartContext';

// Floats above the page, or takes its own row inside the cart drawer (which
// would otherwise have its totals covered)
export default function Toast({ inDrawer = false }) {
  const { toast, isCartDrawerOpen } = useCart();
  if (!toast || inDrawer !== isCartDrawerOpen) return null;

  return (
    <div className={inDrawer ? 'toast-row' : 'toast-container'}>
      <div className={`toast toast-${toast.type}`}>
        <span>{toast.message}</span>
      </div>
    </div>
  );
}
