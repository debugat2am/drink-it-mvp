export const COUPONS = {
  DRINKIT50: { discount: 50 },
  CAMPUS50: { discount: 50 },
  FIRSTDRINK: { discount: 30, firstOrderOnly: true }
};

export function findCoupon(code) {
  return Object.hasOwn(COUPONS, code) ? { code, ...COUPONS[code] } : null;
}
