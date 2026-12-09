---
title: Copy-on-Write
impact: MEDIUM
tags: grokking-simplicity, functional, immutability, data
---

## Copy-on-Write

Avoid mutating shared data. Return new copies when state is shared or long-lived.

### The Principle

Prefer copy-on-write at boundaries and for shared state. Local mutation can be
acceptable when data does not escape the function.

```
Instead of:  data.field = newValue;      // Mutation
Do:          { ...data, field: newValue } // Copy with change
```

### Why It Matters

1. **Predictability**: No surprise mutations from other code
2. **Debugging**: Previous states preserved
3. **Concurrency**: No race conditions on shared data
4. **Testing**: Inputs never modified by functions

### Incorrect (mutation)

```typescript
// Mutates the original array
function addItem(cart: Cart, item: Item): Cart {
  cart.items.push(item);  // Mutation!
  cart.updatedAt = new Date();  // Mutation!
  return cart;
}

// Mutates nested object
function updateUserAddress(user: User, address: Address): User {
  user.address = address;  // Mutation!
  user.address.verified = false;  // Nested mutation!
  return user;
}

// Problem: original data is changed
const cart = { items: [] };
const newCart = addItem(cart, { id: 1, name: 'Book' });
console.log(cart.items.length); // 1 - original was mutated!
```

### Correct (copy-on-write)

```typescript
// Returns new array with item added
function addItem(cart: Cart, item: Item): Cart {
  return {
    ...cart,
    items: [...cart.items, item],  // New array
    updatedAt: new Date(),
  };
}

// Returns new object with address updated
function updateUserAddress(user: User, address: Address): User {
  return {
    ...user,
    address: {
      ...address,
      verified: false,
    },
  };
}

// Original unchanged
const cart = { items: [], updatedAt: new Date() };
const newCart = addItem(cart, { id: 1, name: 'Book' });
console.log(cart.items.length);    // 0 - original preserved
console.log(newCart.items.length); // 1 - new cart has item
```

### Common Patterns

#### Array Operations

```typescript
// Add item
const added = [...array, newItem];

// Remove item
const removed = array.filter(item => item.id !== idToRemove);

// Update item
const updated = array.map(item => 
  item.id === idToUpdate ? { ...item, ...changes } : item
);

// Insert at index
const inserted = [
  ...array.slice(0, index),
  newItem,
  ...array.slice(index)
];
```

#### Object Operations

```typescript
// Update field
const updated = { ...obj, field: newValue };

// Remove field
const { fieldToRemove, ...rest } = obj;

// Nested update
const nested = {
  ...obj,
  nested: {
    ...obj.nested,
    field: newValue,
  },
};

// Merge objects
const merged = { ...obj1, ...obj2 };
```

### Deep Updates

For deeply nested structures, consider helper libraries:

```typescript
// Manual (verbose but explicit)
function updateNestedItem(
  state: State,
  orderId: string,
  itemId: string,
  quantity: number
): State {
  return {
    ...state,
    orders: state.orders.map(order =>
      order.id === orderId
        ? {
            ...order,
            items: order.items.map(item =>
              item.id === itemId
                ? { ...item, quantity }
                : item
            ),
          }
        : order
    ),
  };
}

// With Immer (cleaner for complex updates)
import { produce } from 'immer';

const newState = produce(state, draft => {
  const order = draft.orders.find(o => o.id === orderId);
  const item = order?.items.find(i => i.id === itemId);
  if (item) item.quantity = quantity;
});
```

### Performance Considerations

Copy-on-write is generally fast enough. When it isn't:

| Situation | Solution |
|-----------|----------|
| Very large arrays (10k+) | Use persistent data structures (Immutable.js) |
| Frequent updates | Batch updates, use Immer |
| Performance-critical paths | Profile first, then optimize if needed |

### Checklist

- [ ] Does the function mutate shared or input state? (Should not)
- [ ] Are new values returned at boundaries? (Should be)
- [ ] Is original data preserved after the call? (Should be)
- [ ] Do nested updates copy all shared levels? (Should do)
