const SIZE_PRICE_ADJUSTMENTS = {
  'Small (-₹20)': -20,
  'Regular': 0,
  'Large (+₹40)': 40
};

const MIN_UNIT_PRICE = 20;

export const FREE_DELIVERY_THRESHOLD = 349;

// Counted per drink, across all its sizes and options
export const MAX_PER_DRINK = 20;

export const SIZE_OPTIONS = Object.keys(SIZE_PRICE_ADJUSTMENTS);

export function getUnitPrice(product, size) {
  return Math.max(MIN_UNIT_PRICE, product.price + (SIZE_PRICE_ADJUSTMENTS[size] ?? 0));
}

export const isHot = (product) => product.temperature === 'Hot';

export function formatOptions({ size, ice, sugar }) {
  return [size, ice, sugar].filter(Boolean).join(' • ');
}

// A cart line is one product in one exact configuration
export function createCartItem(product, quantity, options, unitPrice) {
  const size = options?.size || 'Regular';
  const ice = isHot(product) ? '' : options?.ice || 'Standard Ice';
  const sugar = options?.sugar || 'Normal Sweet';
  return {
    id: [product.id, size, ice, sugar].join('|'),
    product,
    quantity,
    options: { size, ice, sugar },
    unitPrice: unitPrice ?? getUnitPrice(product, size)
  };
}

export function getDrinkQuantity(cart, productId) {
  return cart.reduce((sum, item) => (item.product.id === productId ? sum + item.quantity : sum), 0);
}

// Add as many as the limit allows, merging with an identical line
export function addCartItem(cart, newItem) {
  const room = MAX_PER_DRINK - getDrinkQuantity(cart, newItem.product.id);
  const quantity = Math.min(newItem.quantity, room);
  if (quantity <= 0) return cart;
  if (cart.some((item) => item.id === newItem.id)) {
    return cart.map((item) => (item.id === newItem.id ? { ...item, quantity: item.quantity + quantity } : item));
  }
  return [...cart, { ...newItem, quantity }];
}

// Orders placed before unit prices were saved were charged at the base price
export function getLineTotal(item) {
  return (item.unitPrice ?? item.product.price) * item.quantity;
}
