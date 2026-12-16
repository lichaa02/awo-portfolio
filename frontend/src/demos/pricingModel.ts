export const defaults = { price: 100000, cost: 52000, fee: 14, shipping: 6000 };
export function calculate({ price, cost, fee, shipping }: typeof defaults) {
  if (
    ![price, cost, fee, shipping].every(Number.isFinite) ||
    price <= 0 ||
    cost < 0 ||
    shipping < 0 ||
    fee < 0 ||
    fee > 100
  )
    return null;
  const charge = (price * fee) / 100;
  const profit = price - cost - charge - shipping;
  return { charge, profit, margin: (profit * 100) / price };
}
