---
title: Illegal States Unrepresentable
impact: HIGH
tags: craftsman, domain-modeling, types, validation, correctness
---

## Illegal States Unrepresentable

Model the domain so invalid states cannot exist in the type system.

### The Principle

An illegal state is any state that violates business rules or blocks progress.
If a state is invalid, make it impossible (or very hard) to construct.

### Techniques

1. **Model with precise types** (avoid `string`/`number` for everything).
2. **Use smart constructors** that validate raw input at the boundary.
3. **Prefer tagged unions** for state machines and workflows.
4. **Use opaque/branded types** to distinguish IDs and primitives.
5. **Enforce non-empty collections** when empty is invalid.

### Incorrect (raw primitives)

```typescript
type UserId = string;
type OrderId = string;

function doesOrderBelongToUser(userId: UserId, orderId: OrderId) {
  // easy to swap arguments by accident
}
```

### Correct (opaque/branded IDs)

```typescript
type Brand<K, T> = K & { readonly __brand: T };

type UserId = Brand<string, 'UserId'>;
type OrderId = Brand<string, 'OrderId'>;

function doesOrderBelongToUser(userId: UserId, orderId: OrderId) {
  // types prevent swapping
}
```

### Incorrect (empty list allowed)

```typescript
function head<T>(items: T[]): T | undefined {
  return items[0];
}
```

### Correct (non-empty list)

```typescript
type NonEmptyArray<T> = [T, ...T[]];

function head<T>(items: NonEmptyArray<T>): T {
  return items[0];
}
```

### Smart Constructor (boundary validation)

```typescript
type Email = Brand<string, 'Email'>;

function parseEmail(input: string): Email | null {
  if (!/^[^@]+@[^@]+\.[^@]+$/.test(input)) return null;
  return input as Email;
}
```

### State Machine (tagged union)

```typescript
type OrderState =
  | { tag: 'Draft' }
  | { tag: 'Paid'; receiptId: string }
  | { tag: 'Shipped'; trackingId: string };

function ship(order: OrderState): OrderState {
  if (order.tag !== 'Paid') return order;
  return { tag: 'Shipped', trackingId: '...' };
}
```

### Checklist

- [ ] Are domain concepts represented by distinct types?
- [ ] Are inputs validated at the boundary (smart constructors)?
- [ ] Are invalid states impossible to construct?
- [ ] Are workflows modeled as tagged unions?
- [ ] Are raw primitives hidden behind domain types?
