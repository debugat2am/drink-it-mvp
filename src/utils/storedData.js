import { PRODUCTS } from '../data/products';
import { LOCATIONS } from '../data/locations';
import { findCoupon } from '../data/coupons';
import { createCartItem, isHot } from './cartItems';

export const ORDER_STAGES = ['Order Confirmed', 'Preparing', 'Picked Up', 'On the Way', 'Delivered'];

// Turn whatever is in localStorage into data the app can safely render.
// Each parser returns null when the value is unusable, so the default applies.

const isObject = (value) => typeof value === 'object' && value !== null;
const isPrice = (value) => Number.isFinite(value) && value >= 0;
const toPrice = (value) => (isPrice(value) ? value : 0);
const toText = (value) => (typeof value === 'string' ? value : '');
const isQuantity = (value) => Number.isInteger(value) && value > 0;
const findProduct = (id) => PRODUCTS.find((product) => product.id === id);

function parseOptions(options, product) {
  if (!isObject(options)) return undefined;
  return {
    size: toText(options.size),
    ice: isHot(product) ? '' : toText(options.ice),
    sugar: toText(options.sugar)
  };
}

export function parseCart(value) {
  if (!Array.isArray(value)) return null;
  const items = new Map();
  value.forEach((saved) => {
    const product = findProduct(saved?.product?.id);
    if (!product || !isQuantity(saved.quantity)) return;
    const unitPrice = isPrice(saved.unitPrice) ? saved.unitPrice : undefined;
    const item = createCartItem(product, saved.quantity, parseOptions(saved.options, product), unitPrice);
    // Hot drinks saved with different ice options are now the same item
    const existing = items.get(item.id);
    items.set(item.id, existing ? { ...existing, quantity: existing.quantity + item.quantity } : item);
  });
  return [...items.values()];
}

function parseOrderItem(saved) {
  const product = findProduct(saved?.product?.id);
  if (!product || !isQuantity(saved.quantity)) return null;
  // Keep the price paid, but use the current photo and details
  const price = isPrice(saved.product.price) ? saved.product.price : product.price;
  return {
    product: { ...product, price },
    quantity: saved.quantity,
    options: parseOptions(saved.options, product),
    unitPrice: isPrice(saved.unitPrice) ? saved.unitPrice : undefined
  };
}

function parseOrder(saved) {
  if (!isObject(saved) || typeof saved.id !== 'string' || !Array.isArray(saved.items)) return null;
  if (typeof saved.createdAt !== 'string' || Number.isNaN(Date.parse(saved.createdAt))) return null;
  const items = saved.items.map(parseOrderItem).filter(Boolean);
  if (items.length === 0) return null;

  const stage = saved.currentStageIndex;
  const currentStageIndex = Number.isInteger(stage) && stage >= 0 && stage < ORDER_STAGES.length ? stage : 0;
  const partner = isObject(saved.deliveryPartner) ? saved.deliveryPartner : {};
  return {
    id: saved.id,
    createdAt: saved.createdAt,
    items,
    subtotal: toPrice(saved.subtotal),
    deliveryFee: toPrice(saved.deliveryFee),
    platformFee: toPrice(saved.platformFee),
    discount: toPrice(saved.discount),
    total: toPrice(saved.total),
    recipientName: toText(saved.recipientName),
    deliveryAddress: toText(saved.deliveryAddress),
    contactNumber: toText(saved.contactNumber),
    paymentMethod: toText(saved.paymentMethod),
    specialInstructions: toText(saved.specialInstructions),
    status: ORDER_STAGES[currentStageIndex],
    currentStageIndex,
    deliveryPartner: {
      name: toText(partner.name),
      phone: toText(partner.phone),
      vehicle: toText(partner.vehicle),
      rating: isPrice(partner.rating) ? partner.rating : undefined
    }
  };
}

export function parseOrders(value) {
  return Array.isArray(value) ? value.map(parseOrder).filter(Boolean) : null;
}

export function parseFavorites(value) {
  return Array.isArray(value) ? [...new Set(value)].filter(findProduct) : null;
}

export function parseLocation(value) {
  return LOCATIONS.find((location) => location.id === value?.id) ?? null;
}

// An empty string means no coupon
export function parseCouponCode(value) {
  return typeof value === 'string' && findCoupon(value) ? value : null;
}
