---
title: Extract Calculations from Actions
impact: HIGH
tags: grokking-simplicity, functional, refactoring, purity
---

## Extract Calculations from Actions

When you find business logic inside an action, extract it into a pure calculation function.

### The Pattern

1. Identify the pure logic buried in an action
2. Extract it to a separate function
3. Pass inputs as arguments, return outputs as values
4. Call the calculation from the action

### Incorrect (logic buried in action)

```typescript
// Business logic is trapped inside the API handler
async function handleCheckout(req: Request, res: Response) {
  const cart = await getCart(req.userId);
  
  // Business logic mixed with HTTP handling
  let discount = 0;
  if (cart.items.length > 10) {
    discount = 0.1; // 10% for bulk orders
  }
  if (cart.customer.isPremium) {
    discount = Math.max(discount, 0.15); // 15% for premium
  }
  if (cart.couponCode === 'SAVE20') {
    discount = Math.max(discount, 0.2); // 20% coupon
  }
  
  const subtotal = cart.items.reduce((sum, i) => sum + i.price * i.quantity, 0);
  const discountAmount = subtotal * discount;
  const total = subtotal - discountAmount;
  
  // Can't test discount logic without HTTP mocking!
  await saveOrder({ ...cart, discount, discountAmount, total });
  res.json({ success: true, total });
}
```

### Correct (calculations extracted)

```typescript
// CALCULATION: Determine applicable discount (pure, testable)
function calculateDiscount(cart: Cart): number {
  let discount = 0;
  
  if (cart.items.length > 10) {
    discount = 0.1;
  }
  if (cart.customer.isPremium) {
    discount = Math.max(discount, 0.15);
  }
  if (cart.couponCode === 'SAVE20') {
    discount = Math.max(discount, 0.2);
  }
  
  return discount;
}

// CALCULATION: Calculate order totals (pure, testable)
function calculateOrderTotals(cart: Cart, discount: number) {
  const subtotal = cart.items.reduce((sum, i) => sum + i.price * i.quantity, 0);
  const discountAmount = subtotal * discount;
  const total = subtotal - discountAmount;
  
  return { subtotal, discount, discountAmount, total };
}

// ACTION: Thin orchestration
async function handleCheckout(req: Request, res: Response) {
  const cart = await getCart(req.userId);
  
  const discount = calculateDiscount(cart);           // Call calculation
  const totals = calculateOrderTotals(cart, discount); // Call calculation
  
  await saveOrder({ ...cart, ...totals });            // Action
  res.json({ success: true, total: totals.total });   // Action
}
```

### Now You Can Test the Logic

```typescript
describe('calculateDiscount', () => {
  it('gives 10% for bulk orders', () => {
    const cart = createCart({ itemCount: 11 });
    expect(calculateDiscount(cart)).toBe(0.1);
  });
  
  it('gives 15% for premium customers', () => {
    const cart = createCart({ isPremium: true });
    expect(calculateDiscount(cart)).toBe(0.15);
  });
  
  it('takes highest discount when multiple apply', () => {
    const cart = createCart({ itemCount: 11, couponCode: 'SAVE20' });
    expect(calculateDiscount(cart)).toBe(0.2); // Coupon wins
  });
});
```

### Signs You Need to Extract

| Signal | Action |
|--------|--------|
| Business logic in API handler | Extract to calculation |
| Complex conditionals in effect | Extract to calculation |
| Logic you want to test but can't | Extract to calculation |
| Same logic needed in multiple places | Extract to shared calculation |

### Extraction Checklist

- [ ] Does the extracted function have any side effects? (Should be no)
- [ ] Does it depend only on its arguments? (Should be yes)
- [ ] Can you test it without mocking? (Should be yes)
- [ ] Does the name describe what it calculates? (Should be yes)
