// @vitest-environment jsdom
import { cleanup, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import App from '../src/App';

vi.mock('canvas-confetti', () => ({ default: vi.fn() }));

beforeEach(() => {
  localStorage.clear();
  window.scrollTo = vi.fn();
  window.matchMedia = () => ({ matches: false, addEventListener: vi.fn(), removeEventListener: vi.fn() });
});

afterEach(cleanup);

it('leaves Explore with one Back press after resetting the filters panel', async () => {
  window.location.hash = '/';
  render(<App />);
  const user = userEvent.setup();
  await user.click(screen.getByRole('link', { name: /View all drinks for/ }));
  expect(window.location.hash).toContain('/explore?mood=');

  await user.click(screen.getByRole('button', { name: 'Open filter settings' }));
  await waitFor(() => expect(window.history.state?.isPopup).toBe(true));
  await user.click(screen.getByRole('button', { name: 'Reset' }));
  await waitFor(() => expect(window.location.hash).toBe('#/explore'));

  window.history.back();
  await waitFor(() => expect(window.location.hash).toBe('#/'));
});

it('keeps the filters panel open when it is reopened right after a reset', async () => {
  window.location.hash = '/';
  render(<App />);
  const user = userEvent.setup();
  await user.click(screen.getByRole('link', { name: /View all drinks for/ }));
  await user.click(screen.getByRole('button', { name: 'Open filter settings' }));
  await waitFor(() => expect(window.history.state?.isPopup).toBe(true));

  // Reopen as soon as the browser has stepped back, before the page updates
  const openButton = screen.getByRole('button', { name: 'Open filter settings' });
  window.addEventListener('popstate', () => openButton.click(), { once: true });
  await user.click(screen.getByRole('button', { name: 'Reset' }));

  await waitFor(() => expect(window.location.hash).toBe('#/explore'));
  await waitFor(() => expect(window.history.state?.isPopup).toBe(true));
  await new Promise((resolve) => setTimeout(resolve, 100));
  expect(document.querySelector('.filters-sidebar').className).toContain('mobile-visible');
  expect(screen.getByLabelText('Craving or occasion').value).toBe('all');
});

it('updates Explore when the address is edited by hand', async () => {
  window.location.hash = '/explore?category=tea';
  render(<App />);
  const activeCategory = () => document.querySelector('.cat-chip-btn.active').textContent;
  expect(activeCategory()).toContain('Tea');

  // jsdom doesn't send the popstate that browsers do after an address edit
  window.location.hash = '/explore?category=juices';
  window.dispatchEvent(new PopStateEvent('popstate', { state: null }));
  await waitFor(() => expect(activeCategory()).toContain('Juices'));
});

it('follows an address typed again after a reset', async () => {
  const editAddress = (address) => {
    window.history.pushState(null, '', `#${address}`);
    window.dispatchEvent(new PopStateEvent('popstate', { state: null }));
  };
  const activeCategory = () => document.querySelector('.cat-chip-btn.active').textContent;
  window.history.replaceState(null, '', '#/explore?category=tea');
  render(<App />);
  const user = userEvent.setup();
  await user.click(screen.getByRole('button', { name: 'Open filter settings' }));
  await waitFor(() => expect(window.history.state?.isPopup).toBe(true));
  // The phone menu closes once the app has seen the new address, so use it to
  // tell when the reset has finished
  await user.click(screen.getByRole('button', { name: 'Toggle navigation menu' }));
  await user.click(screen.getByRole('button', { name: 'Reset' }));
  await waitFor(() => expect(document.querySelector('.mobile-drawer-menu')).toBeNull());
  expect(window.location.hash).toBe('#/explore');
  expect(activeCategory()).toContain('All Drinks');

  editAddress('/explore?category=tea');
  await waitFor(() => expect(activeCategory()).toContain('Tea'));

  // Going back to the reset page shows every drink again
  window.history.back();
  await waitFor(() => expect(activeCategory()).toContain('All Drinks'));
});

it('closes the phone menu when the address is edited by hand', async () => {
  window.history.replaceState(null, '', '#/explore?category=tea');
  render(<App />);
  const user = userEvent.setup();
  const menu = () => document.querySelector('.mobile-drawer-menu');

  for (const address of ['/explore?category=juices', '/favorites']) {
    await user.click(document.querySelector('.mobile-hamburger-btn'));
    expect(menu()).not.toBeNull();
    window.history.pushState(null, '', `#${address}`);
    window.dispatchEvent(new PopStateEvent('popstate', { state: null }));
    await waitFor(() => expect(menu()).toBeNull());
  }
});
