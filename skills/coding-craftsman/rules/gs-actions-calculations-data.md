---
title: Actions, Calculations, and Data
impact: CRITICAL
tags: grokking-simplicity, functional, purity, side-effects, fundamentals
---

## Actions, Calculations, and Data

All code falls into three categories. Identifying which you're writing is the foundation of functional thinking.

| Type | Characteristics | When Called | Testability |
|------|----------------|-------------|-------------|
| **Data** | Inert values, no behavior | N/A - just exists | Trivially inspectable |
| **Calculations** | Pure functions, same input → same output | Anytime, any number of times | Easy - no setup needed |
| **Actions** | Side effects, depend on when/how often called | Timing and frequency matter | Hard - requires mocking/setup |

### The Hierarchy

```
Data (safest) → Calculations (safe) → Actions (dangerous)
```

Push code toward data and calculations. Minimize actions.

### Incorrect (mixed concerns)

```typescript
// This function is an ACTION because it contains side effects,
// but it also has CALCULATIONS mixed in
async function processOrder(order: Order) {
  // Calculation (pure)
  const subtotal = order.items.reduce((sum, item) => sum + item.price, 0);
  const tax = subtotal * 0.1;
  const total = subtotal + tax;
  
  // Action (side effect)
  await database.save({ ...order, subtotal, tax, total });
  
  // Action (side effect)
  await emailService.send(order.customer.email, `Your total is ${total}`);
  
  // Action (side effect - logging)
  console.log(`Order ${order.id} processed`);
  
  return { subtotal, tax, total }; // Data
}

// Problems:
// 1. Can't test calculations without database/email mocks
// 2. Can't reuse calculation logic elsewhere
// 3. Order of operations is hidden in implementation
```

### Correct (separated)

```typescript
// DATA - just values
interface OrderTotals {
  subtotal: number;
  tax: number;
  total: number;
}

// CALCULATION - pure, testable, reusable
function calculateOrderTotals(order: Order): OrderTotals {
  const subtotal = order.items.reduce((sum, item) => sum + item.price, 0);
  const tax = subtotal * 0.1;
  const total = subtotal + tax;
  return { subtotal, tax, total };
}

// CALCULATION - pure formatting
function formatOrderEmail(customerName: string, total: number): string {
  return `Dear ${customerName}, your total is $${total.toFixed(2)}`;
}

// ACTION - thin orchestration layer
async function processOrder(
  order: Order,
  db: Database,
  email: EmailService
): Promise<OrderTotals> {
  const totals = calculateOrderTotals(order);  // Call calculation
  
  await db.save({ ...order, ...totals });       // Action
  
  const message = formatOrderEmail(order.customer.name, totals.total);
  await email.send(order.customer.email, message);  // Action
  
  return totals;  // Return data
}
```

### Identifying Code Type

| Question | If Yes → |
|----------|----------|
| Does it read from or write to external state? | Action |
| Does it depend on current time? | Action |
| Does it produce different results when called twice? | Action |
| Does it have no external dependencies and always return same output for same input? | Calculation |
| Is it just a value with no behavior? | Data |

### Benefits of Separation

1. **Testability**: Calculations can be unit tested without mocks
2. **Reusability**: Calculations can be used in multiple contexts
3. **Reasoning**: Easier to understand code when effects are isolated
4. **Debugging**: Side effects are localized to known places
