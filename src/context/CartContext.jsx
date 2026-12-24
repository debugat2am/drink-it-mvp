import React, { createContext, useContext, useRef, useState } from 'react';
import confetti from 'canvas-confetti';
import { LOCATIONS } from '../data/locations';
import { PRODUCTS } from '../data/products';
import { findCoupon } from '../data/coupons';
import { useStoredState } from '../hooks/useStoredState';
import {
  addCartItem,
  createCartItem,
  FREE_DELIVERY_THRESHOLD,
  getDrinkQuantity,
  getLineTotal,
  MAX_PER_DRINK
} from '../utils/cartItems';
import {
  ORDER_STAGES,
  parseCart,
  parseCouponCode,
  parseFavorites,
  parseLocation,
  parseOrders
} from '../utils/storedData';

const CartContext = createContext();

const STORAGE_KEYS = {
  CART: 'drinkit_cart_v1',
  FAVORITES: 'drinkit_favorites_v1',
  ORDERS: 'drinkit_orders_v1',
  LOCATION: 'drinkit_location_v1',
  COUPON: 'drinkit_coupon_v1'
};

// Shown in the order history before the user has ordered anything
const SAMPLE_ORDER_ID = 'DRK-7841';

const getEmptyCart = () => [];
const getDefaultFavorites = () => ['prod-1', 'prod-4', 'prod-10'];
const getDefaultLocation = () => LOCATIONS[0];
const getNoCoupon = () => '';
const getSampleOrders = () => [
  {
    id: SAMPLE_ORDER_ID,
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

export function CartProvider({ children }) {
  const [cart, setCart] = useStoredState(STORAGE_KEYS.CART, parseCart, getEmptyCart);
  const [favorites, setFavorites] = useStoredState(STORAGE_KEYS.FAVORITES, parseFavorites, getDefaultFavorites);
  const [orders, setOrders] = useStoredState(STORAGE_KEYS.ORDERS, parseOrders, getSampleOrders);
  const [currentLocation, setCurrentLocation] = useStoredState(STORAGE_KEYS.LOCATION, parseLocation, getDefaultLocation);
  const [couponCode, setCouponCode] = useStoredState(STORAGE_KEYS.COUPON, parseCouponCode, getNoCoupon);

  // Active product modal
  const [activeProduct, setActiveProduct] = useState(null);

  // Cart Drawer open state
  const [isCartDrawerOpen, setIsCartDrawerOpen] = useState(false);

  // Location selector modal open state
  const [isLocationModalOpen, setIsLocationModalOpen] = useState(false);

  // Toast notification state
  const [toast, setToast] = useState(null);
  const toastTimerRef = useRef(null);

  const showToast = (message, type = 'success') => {
    // Each message gets its full time, even if an earlier one was still showing
    clearTimeout(toastTimerRef.current);
    setToast({ message, type });
    toastTimerRef.current = setTimeout(() => {
      setToast(null);
    }, 2800);
  };

  const addToCart = (product, quantity = 1, options = {}, unitPrice) => {
    const newItem = createCartItem(product, quantity, options, unitPrice);
    setCart((prev) => addCartItem(prev, newItem));
    if (getDrinkQuantity(cart, product.id) + quantity > MAX_PER_DRINK) {
      showToast(`You can order up to ${MAX_PER_DRINK} of each drink`, 'info');
    } else {
      showToast(`Added ${product.name} to cart!`);
    }
  };

  const reorder = (order) => {
    const newItems = order.items.map((item) => createCartItem(item.product, item.quantity, item.options, item.unitPrice));
    setCart((prev) => newItems.reduce(addCartItem, prev));
    const isOverLimit = newItems.some(({ product }) =>
      getDrinkQuantity(cart, product.id) + getDrinkQuantity(newItems, product.id) > MAX_PER_DRINK
    );
    showToast(isOverLimit ? `You can order up to ${MAX_PER_DRINK} of each drink` : 'Added your order to the cart!', isOverLimit ? 'info' : 'success');
  };

  const canAddMore = (product) => getDrinkQuantity(cart, product.id) < MAX_PER_DRINK;

  const updateQuantity = (itemId, delta) => {
    setCart((prev) => {
      return prev
        .map((item) => {
          if (item.id === itemId) {
            if (delta > 0 && getDrinkQuantity(prev, item.product.id) + delta > MAX_PER_DRINK) return item;
            const nextQty = item.quantity + delta;
            return nextQty > 0 ? { ...item, quantity: nextQty } : null;
          }
          return item;
        })
        .filter(Boolean);
    });
  };

  const removeFromCart = (itemId) => {
    setCart((prev) => prev.filter((item) => item.id !== itemId));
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
  const subtotal = cart.reduce((sum, item) => sum + getLineTotal(item), 0);
  const totalItemCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  // Free delivery from ₹349, else ₹25
  const deliveryFee = subtotal >= FREE_DELIVERY_THRESHOLD || subtotal === 0 ? 0 : 25;
  const platformFee = subtotal > 0 ? 5 : 0;
  const hasOrdered = orders.some((order) => order.id !== SAMPLE_ORDER_ID);
  const canUseCoupon = (coupon) => !(coupon.firstOrderOnly && hasOrdered);
  const savedCoupon = findCoupon(couponCode);
  const appliedCoupon = savedCoupon && canUseCoupon(savedCoupon) ? savedCoupon : null;
  const discountAmount = appliedCoupon ? appliedCoupon.discount : 0;
  const grandTotal = Math.max(0, subtotal + deliveryFee + platformFee - discountAmount);

  // Place demo order
  const placeDemoOrder = ({ recipientName, deliveryAddress, contactNumber, paymentMethod, specialInstructions }) => {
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
      recipientName,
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
    setCouponCode('');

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
    setOrders((prev) => {
      return prev.map((ord) => {
        if (ord.id === orderId) {
          const nextIndex = Math.min(ORDER_STAGES.length - 1, (ord.currentStageIndex ?? 0) + 1);
          return {
            ...ord,
            currentStageIndex: nextIndex,
            status: ORDER_STAGES[nextIndex]
          };
        }
        return ord;
      });
    });
  };

  const applyCouponCode = (code) => {
    const coupon = findCoupon(code.trim().toUpperCase());
    if (!coupon) {
      showToast('Invalid coupon code', 'error');
      return false;
    }
    if (!canUseCoupon(coupon)) {
      showToast(`${coupon.code} is only valid on your first order`, 'error');
      return false;
    }
    setCouponCode(coupon.code);
    showToast(`Coupon applied: ₹${coupon.discount} discount!`);
    return true;
  };

  const removeCoupon = () => {
    setCouponCode('');
    showToast('Coupon removed', 'info');
  };

  return (
    <CartContext.Provider
      value={{
        cart,
        addToCart,
        reorder,
        canAddMore,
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
