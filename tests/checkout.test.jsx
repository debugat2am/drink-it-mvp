// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import App from '../src/App';
import { PRODUCTS } from '../src/data/products';
import { createCartItem } from '../src/utils/cartItems';

vi.mock('canvas-confetti', () => ({ default: vi.fn() }));

const coldBrew = PRODUCTS.find((product) => product.id === 'prod-1');
const savedOrders = () => JSON.parse(localStorage.getItem('drinkit_orders_v1'));

function openPage(path, cart = []) {
  localStorage.setItem('drinkit_cart_v1', JSON.stringify(cart));
  window.location.hash = path;
  render(<App />);
  return userEvent.setup();
}

async function applyCoupon(user, code) {
  await user.type(document.querySelector('.coupon-input'), code);
  fireEvent.submit(document.querySelector('.coupon-input').closest('form'));
}

beforeEach(() => {
  localStorage.clear();
  window.scrollTo = vi.fn();
  Element.prototype.scrollIntoView = vi.fn();
});

afterEach(cleanup);

it('goes from cart to a placed order with the right total', async () => {
  const user = openPage('/cart', [createCartItem(coldBrew, 1, { size: 'Large (+₹40)' })]);
  await applyCoupon(user, 'drinkit50');
  await user.click(document.querySelector('#cart-page-checkout-btn'));

  const fill = async (label, value) => {
    const input = screen.getByLabelText(label);
    await user.clear(input);
    await user.type(input, value);
  };
  await fill(/Recipient Name/, 'Asha');
  await fill(/Contact Number/, '9876543210');
  await fill(/Specific Room/, 'Room 204');
  await user.click(screen.getByRole('radio', { name: /Cash on Delivery/ }));
  await user.click(document.querySelector('#place-demo-order-btn'));

  // 189 + 25 delivery + 5 platform fee - 50 coupon
  await waitFor(() => expect(savedOrders()[0].total).toBe(169), { timeout: 5000 });
  expect(savedOrders()[0]).toMatchObject({ subtotal: 189, deliveryFee: 25, platformFee: 5, discount: 50 });
  expect(savedOrders()[0].paymentMethod).toMatch(/cash/i);
  expect(JSON.parse(localStorage.getItem('drinkit_cart_v1'))).toEqual([]);
}, 15000);

it('does not place an order with missing details', async () => {
  const user = openPage('/checkout', [createCartItem(coldBrew, 1)]);
  const before = savedOrders();
  await user.clear(screen.getByLabelText(/Recipient Name/));
  await user.click(document.querySelector('#place-demo-order-btn'));
  expect(screen.getByText('Enter the name of the person receiving the order.')).toBeTruthy();
  const field = screen.getByLabelText(/Recipient Name/);
  expect(document.activeElement).toBe(field);
  expect(Element.prototype.scrollIntoView.mock.contexts).toContain(field);
  expect(savedOrders()).toEqual(before);
});

it.each([
  [2, 25],
  [3, 0]
])('charges delivery for %i drinks at ₹%i', async (quantity, deliveryFee) => {
  const user = openPage('/cart', [createCartItem(coldBrew, quantity)]);
  await user.click(document.querySelector('#cart-page-checkout-btn'));
  const total = 149 * quantity + deliveryFee + 5;
  expect(within(document.querySelector('main')).getAllByText(new RegExp(`₹${total}\\b`)).length).toBeGreaterThan(0);
});

it('rejects an unknown coupon', async () => {
  const user = openPage('/cart', [createCartItem(coldBrew, 1)]);
  await applyCoupon(user, 'NOPE');
  expect(screen.getByText('Invalid coupon code')).toBeTruthy();
});

it.each(['brew cold', 'cold  brew', ' COLD   brew '])('finds the cold brew when searching "%s"', (search) => {
  openPage(`/explore?search=${encodeURIComponent(search)}`);
  expect(document.querySelector('#product-prod-1')).toBeTruthy();
  expect(document.querySelector('#product-prod-4')).toBeNull();
});

it('says so when an order does not exist', () => {
  openPage('/order-tracking?orderId=DRK-0000');
  expect(screen.getByRole('heading', { name: 'Order Not Found' })).toBeTruthy();
});
