---
title: Stratified Design
impact: MEDIUM
tags: grokking-simplicity, architecture, layers, abstraction
---

## Stratified Design

Organize code in layers where each layer only calls layers below. Higher layers are more specific; lower layers are more general.

### The Principle

```
┌─────────────────────────────────────┐
│  Application Layer (most specific)  │  Uses domain + utilities
├─────────────────────────────────────┤
│  Domain Layer (business logic)      │  Uses utilities only
├─────────────────────────────────────┤
│  Utility Layer (most general)       │  Uses nothing (or language primitives)
└─────────────────────────────────────┘
```

**Rule:** A function should only call functions at the same level or below—never above.

### Incorrect (layers violated)

```typescript
// UTILITY - but calls domain layer (violation!)
function formatPrice(amount: number): string {
  const discount = calculateMemberDiscount(); // Calling UP to domain layer!
  return `$${(amount - discount).toFixed(2)}`;
}

// DOMAIN - but calls application layer (violation!)
function calculateOrderTotal(order: Order): number {
  const items = fetchOrderItems(order.id); // Calling UP to application layer!
  return items.reduce((sum, i) => sum + i.price, 0);
}

// APPLICATION
function processCheckout(userId: string) {
  // This layer should orchestrate, not be called by lower layers
}
```

### Correct (proper stratification)

```typescript
// ═══════════════════════════════════════════════════════════
// UTILITY LAYER - Generic, reusable, no business knowledge
// ═══════════════════════════════════════════════════════════

function formatCurrency(amount: number): string {
  return `$${amount.toFixed(2)}`;
}

function sum(numbers: number[]): number {
  return numbers.reduce((acc, n) => acc + n, 0);
}

function groupBy<T>(items: T[], key: keyof T): Record<string, T[]> {
  // Generic grouping logic
}

// ═══════════════════════════════════════════════════════════
// DOMAIN LAYER - Business logic, uses utilities
// ═══════════════════════════════════════════════════════════

function calculateMemberDiscount(member: Member): number {
  // Business rule: premium members get 15%
  return member.isPremium ? 0.15 : 0;
}

function calculateOrderTotal(items: OrderItem[]): number {
  // Uses utility layer
  return sum(items.map(i => i.price * i.quantity));
}

function calculateDiscountedTotal(
  items: OrderItem[],
  member: Member
): number {
  const subtotal = calculateOrderTotal(items);  // Same layer
  const discount = calculateMemberDiscount(member);  // Same layer
  return subtotal * (1 - discount);
}

// ═══════════════════════════════════════════════════════════
// APPLICATION LAYER - Orchestration, uses domain + utilities
// ═══════════════════════════════════════════════════════════

async function processCheckout(userId: string): Promise<Receipt> {
  // Gather data (I/O)
  const member = await fetchMember(userId);
  const cart = await fetchCart(userId);
  
  // Use domain layer
  const total = calculateDiscountedTotal(cart.items, member);
  const formattedTotal = formatCurrency(total);  // Use utility layer
  
  // Execute effects
  await chargePayment(member.paymentMethod, total);
  await sendReceipt(member.email, formattedTotal);
  
  return { total, formattedTotal };
}
```

### Layer Characteristics

| Layer | Knows About | Changes When | Example Functions |
|-------|-------------|--------------|-------------------|
| **Utility** | Nothing domain-specific | Language/framework updates | `sum`, `formatDate`, `groupBy` |
| **Domain** | Business concepts | Business rules change | `calculateDiscount`, `validateOrder` |
| **Application** | Both + external systems | Features/workflows change | `processCheckout`, `syncUser` |

### Testing by Layer

```typescript
// Utility tests - trivial
test('sum adds numbers', () => {
  expect(sum([1, 2, 3])).toBe(6);
});

// Domain tests - no I/O mocking
test('premium members get 15% discount', () => {
  const member = { isPremium: true };
  expect(calculateMemberDiscount(member)).toBe(0.15);
});

// Application tests - mock I/O only
test('checkout charges correct amount', async () => {
  mockFetchMember.mockResolvedValue({ isPremium: true });
  mockFetchCart.mockResolvedValue({ items: [{ price: 100, quantity: 1 }] });
  
  await processCheckout('user-1');
  
  expect(mockChargePayment).toHaveBeenCalledWith(expect.anything(), 85);
});
```

### Signs of Layer Violation

| Smell | Meaning |
|-------|---------|
| Utility imports domain types | Utility is too specific |
| Domain calls `fetch` or `await` | Domain has I/O (should be application) |
| Application has complex conditionals | Business logic leaked up |
| Circular imports | Layers are tangled |
