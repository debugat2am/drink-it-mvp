import React, { createContext, useContext, useState, useEffect } from 'react';
import confetti from 'canvas-confetti';
import { LOCATIONS } from '../data/locations';
import { PRODUCTS } from '../data/products';

const CartContext = createContext();

const STORAGE_KEYS = {
  CART: 'drinkit_cart_v1',
  FAVORITES: 'drinkit_favorites_v1',
  ORDERS: 'drinkit_orders_v1',
  LOCATION: 'drinkit_location_v1'
};

export function CartProvider({ children }) {
  // Cart state
  const [cart, setCart] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.CART);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  // Favorites state
  const [favorites, setFavorites] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.FAVORITES);
      return saved ? JSON.parse(saved) : ['prod-1', 'prod-4', 'prod-10'];
    } catch {
      return ['prod-1', 'prod-4', 'prod-10'];
    }
  });

  // Orders state
  const [orders, setOrders] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.ORDERS);
      return saved ? JSON.parse(saved) : [
        {
          id: 'DRK-7841',
          createdAt: new Date(Date.now() - 45 * 60 * 1000).toISOString(),
          items: [
            { product: PRODUCTS[0], quantity: 2 },
            { product: PRODUCTS[5], quantity: 1 }
          ],
          subtotal: 397,
          deliveryFee: 0,
          platformFee: 5,
          discount: 50,
          total: 352,
          deliveryAddress: 'North Campus — Hostel Block C, Room 204',
          contactNumber: '+91 98765 43210',
          paymentMethod: 'UPI (GPay / PhonePe)',
          status: 'Delivered',
          currentStageIndex: 4,
          deliveryPartner: {
            name: 'Aman Sharma',
            phone: '+91 98112 00412',
            vehicle: 'Insulated E-Scooter',
            rating: 4.9
          }
        }
      ];
    } catch {
      return [];
    }
  });

  // Location state
  const [currentLocation, setCurrentLocation] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.LOCATION);
      return saved ? JSON.parse(saved) : LOCATIONS[0];
    } catch {
      return LOCATIONS[0];
    }
  });

  // Active product modal
  const [activeProduct, setActiveProduct] = useState(null);

  // Cart Drawer open state
  const [isCartDrawerOpen, setIsCartDrawerOpen] = useState(false);

  // Location selector modal open state
  const [isLocationModalOpen, setIsLocationModalOpen] = useState(false);

  // Toast notification state
  const [toast, setToast] = useState(null);

  // Coupon state
  const [appliedCoupon, setAppliedCoupon] = useState({ code: 'FIRSTDRINK', discount: 30 });

  // Persist states
  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.CART, JSON.stringify(cart));
  }, [cart]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.FAVORITES, JSON.stringify(favorites));
  }, [favorites]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.ORDERS, JSON.stringify(orders));
  }, [orders]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.LOCATION, JSON.stringify(currentLocation));
  }, [currentLocation]);

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => {
      setToast(null);
    }, 2800);
  };

  const addToCart = (product, quantity = 1, options = {}) => {
    setCart((prev) => {
      const existingIndex = prev.findIndex((item) => item.product.id === product.id);
      if (existingIndex > -1) {
        const next = [...prev];
        next[existingIndex] = {
          ...next[existingIndex],
          quantity: next[existingIndex].quantity + quantity,
          options: { ...next[existingIndex].options, ...options }
        };
        return next;
      }
      return [
        ...prev,
        {
          product,
          quantity,
          options: {
            size: options.size || 'Regular',
            ice: options.ice || 'Standard Ice',
            sugar: options.sugar || 'Normal Sweet'
          }
        }
      ];
    });
    showToast(`Added ${product.name} to cart!`);
  };

  const updateQuantity = (productId, delta) => {
    setCart((prev) => {
      return prev
        .map((item) => {
          if (item.product.id === productId) {
            const nextQty = item.quantity + delta;
            return nextQty > 0 ? { ...item, quantity: nextQty } : null;
          }
          return item;
        })
        .filter(Boolean);
    });
  };

  const removeFromCart = (productId) => {
    setCart((prev) => prev.filter((item) => item.product.id !== productId));
    showToast('Item removed from cart', 'info');
  };

  const clearCart = () => {
    setCart([]);
  };

  const toggleFavorite = (productId) => {
    setFavorites((prev) => {
      const exists = prev.includes(productId);
      if (exists) {
        showToast('Removed from favorites', 'info');
        return prev.filter((id) => id !== productId);
      } else {
        showToast('Saved to your favorites!');
        return [...prev, productId];
      }
    });
  };

  const isFavorite = (productId) => favorites.includes(productId);

  // Cart calculations
  const subtotal = cart.reduce((sum, item) => sum + item.product.price * item.quantity, 0);
  const totalItemCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  // Free delivery over ₹349, else ₹25
  const deliveryFee = subtotal > 349 || subtotal === 0 ? 0 : 25;
  const platformFee = subtotal > 0 ? 5 : 0;
  const discountAmount = appliedCoupon ? appliedCoupon.discount : 0;
  const grandTotal = Math.max(0, subtotal + deliveryFee + platformFee - discountAmount);

  // Place demo order
  const placeDemoOrder = ({ deliveryAddress, contactNumber, paymentMethod, specialInstructions }) => {
    if (cart.length === 0) return null;

    const randomSuffix = Math.floor(1000 + Math.random() * 9000);
    const orderId = `DRK-${randomSuffix}`;

    const newOrder = {
      id: orderId,
      createdAt: new Date().toISOString(),
      items: [...cart],
      subtotal,
      deliveryFee,
      platformFee,
      discount: discountAmount,
      total: grandTotal,
      deliveryAddress,
      contactNumber,
      paymentMethod,
      specialInstructions: specialInstructions || 'Deliver quickly with temperature seal intact',
      status: 'Order Confirmed',
      currentStageIndex: 0,
      deliveryPartner: {
        name: 'Rahul Verma',
        phone: '+91 99201 88310',
        vehicle: 'Insulated E-Bike (Thermos Box #4)',
        rating: 4.95
      }
    };

    setOrders((prev) => [newOrder, ...prev]);
    clearCart();

    // Trigger celebratory confetti
    try {
      confetti({
        particleCount: 80,
        spread: 70,
        origin: { y: 0.6 }
      });
    } catch {
      // safe fallback
    }

    return newOrder;
  };

  const advanceOrderStage = (orderId) => {
    const STAGES = ['Order Confirmed', 'Preparing', 'Picked Up', 'On the Way', 'Delivered'];
    setOrders((prev) => {
      return prev.map((ord) => {
        if (ord.id === orderId) {
          const nextIndex = Math.min(STAGES.length - 1, (ord.currentStageIndex ?? 0) + 1);
          return {
            ...ord,
            currentStageIndex: nextIndex,
            status: STAGES[nextIndex]
          };
        }
        return ord;
      });
    });
  };

  const applyCouponCode = (code) => {
    const upper = code.trim().toUpperCase();
    if (upper === 'DRINKIT50' || upper === 'CAMPUS50') {
      setAppliedCoupon({ code: upper, discount: 50 });
      showToast('Coupon applied: ₹50 discount!');
      return true;
    }
    if (upper === 'FIRSTDRINK') {
      setAppliedCoupon({ code: upper, discount: 30 });
      showToast('Coupon applied: ₹30 discount!');
      return true;
    }
    showToast('Invalid coupon code. Try DRINKIT50 or FIRSTDRINK', 'error');
    return false;
  };

  const removeCoupon = () => {
    setAppliedCoupon(null);
    showToast('Coupon removed', 'info');
  };

  return (
    <CartContext.Provider
      value={{
        cart,
        addToCart,
        updateQuantity,
        removeFromCart,
        clearCart,
        subtotal,
        totalItemCount,
        deliveryFee,
        platformFee,
        discountAmount,
        grandTotal,
        appliedCoupon,
        applyCouponCode,
        removeCoupon,
        favorites,
        toggleFavorite,
        isFavorite,
        orders,
        placeDemoOrder,
        advanceOrderStage,
        currentLocation,
        setCurrentLocation,
        activeProduct,
        setActiveProduct,
        isCartDrawerOpen,
        setIsCartDrawerOpen,
        isLocationModalOpen,
        setIsLocationModalOpen,
        toast,
        showToast
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
}
