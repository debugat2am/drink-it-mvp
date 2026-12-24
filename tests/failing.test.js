import { expect, it } from 'vitest';

it('fails on purpose, to test the branch rule', () => {
  expect(1).toBe(2);
});
