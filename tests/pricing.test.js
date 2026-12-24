import { describe, expect, it } from 'vitest';
import { COUPONS, findCoupon } from '../src/data/coupons';
import { PRODUCTS } from '../src/data/products';
import { addCartItem, createCartItem, formatOptions, getDrinkQuantity, getLineTotal, getUnitPrice, isHot, MAX_PER_DRINK } from '../src/utils/cartItems';
import { validateCheckout } from '../src/utils/checkoutForm';
import { parseCart } from '../src/utils/storedData';

const coldBrew = PRODUCTS.find((product) => product.id === 'prod-1');
const hotDrink = PRODUCTS.find(isHot);

describe('prices', () => {
  it.each([
    ['Small (-₹20)', 129],
    ['Regular', 149],
    ['Large (+₹40)', 189]
  ])('charges %s at ₹%i', (size, price) => {
    expect(getUnitPrice(coldBrew, size)).toBe(price);
  });

  it('never goes below the minimum price', () => {
    expect(getUnitPrice({ price: 30 }, 'Small (-₹20)')).toBe(20);
  });

  it('multiplies the saved unit price by the quantity', () => {
    const item = createCartItem(coldBrew, 3, { size: 'Large (+₹40)' });
    expect(getLineTotal(item)).toBe(567);
  });

  it('charges old orders without a unit price at the base price', () => {
    expect(getLineTotal({ product: coldBrew, quantity: 2 })).toBe(298);
  });
});

describe('cart lines', () => {
  it('keeps different options on separate lines', () => {
    const regular = createCartItem(coldBrew, 1, { size: 'Regular' });
    const large = createCartItem(coldBrew, 1, { size: 'Large (+₹40)' });
    expect(regular.id).not.toBe(large.id);
    expect(createCartItem(coldBrew, 1).id).toBe(regular.id);
  });

  it('has no ice option on hot drinks', () => {
    const item = createCartItem(hotDrink, 1, { ice: 'Less Ice' });
    expect(formatOptions(item.options)).toBe('Regular • Normal Sweet');
  });
});

describe('quantity limit', () => {
  const regular = createCartItem(coldBrew, 15, { size: 'Regular' });
  const large = createCartItem(coldBrew, 10, { size: 'Large (+₹40)' });

  it('counts all sizes of a drink together', () => {
    const cart = [regular, large].reduce(addCartItem, []);
    expect(cart.map((item) => item.quantity)).toEqual([15, 5]);
    expect(addCartItem(cart, regular)).toBe(cart);
  });

  it('applies to carts saved before the limit', () => {
    const cart = parseCart([{ ...regular, quantity: 151 }]);
    expect(getDrinkQuantity(cart, coldBrew.id)).toBe(MAX_PER_DRINK);
  });
});

describe('coupons', () => {
  it('knows the advertised coupons', () => {
    expect(findCoupon('DRINKIT50').discount).toBe(50);
    expect(findCoupon('CAMPUS50').discount).toBe(50);
    expect(findCoupon('FIRSTDRINK')).toEqual({ code: 'FIRSTDRINK', discount: 30, firstOrderOnly: true });
    expect(Object.keys(COUPONS)).toHaveLength(3);
  });

  it.each(['', 'NOPE', 'toString'])('rejects "%s"', (code) => {
    expect(findCoupon(code)).toBeNull();
  });
});

describe('checkout form', () => {
  const valid = { recipientName: 'Asha', contactNumber: '+91 98765 43210', roomDetails: 'Room 204' };

  it('accepts complete details', () => {
    expect(validateCheckout(valid)).toEqual({});
  });

  it('reports every invalid field', () => {
    const errors = validateCheckout({ recipientName: ' ', contactNumber: '12345', roomDetails: '' });
    expect(Object.keys(errors)).toEqual(['recipientName', 'contactNumber', 'roomDetails']);
  });
});
