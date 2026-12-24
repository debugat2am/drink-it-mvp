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
