---
title: Testable Core
impact: MEDIUM
tags: functional-core-imperative-shell, testing, architecture, design-feedback
---

## Testable Core

If testing requires mocking external dependencies, the logic is in the wrong place. Use test difficulty as design feedback.

### The Principle

Testing difficulty is a signal:
- **Easy to test** → Good design (logic is pure, in the right place)
- **Hard to test** → Design problem (logic coupled to I/O)

### The Test Difficulty Spectrum

```
EASY                                                    HARD
  │                                                       │
  ▼                                                       ▼
Pure        Pure with      Needs 1-2      Needs 3+      Needs
function    injected       mocks          mocks         integration
            deps                                        test only

  │◄─────── Functional Core ───────►│◄── Imperative Shell ──►│
```

### Incorrect (untestable logic)

```typescript
// Testing this requires mocking 4 dependencies!
async function calculateShippingCost(orderId: string): Promise<number> {
  // Need to mock database
  const order = await db.orders.findById(orderId);
  
  // Need to mock external API
  const rates = await shippingApi.getRates(order.destination);
  
  // Need to mock config
  const freeShippingThreshold = config.get('FREE_SHIPPING_MIN');
  
  // Business logic buried here
  const subtotal = order.items.reduce((sum, i) => sum + i.price, 0);
  if (subtotal >= freeShippingThreshold) {
    return 0;
  }
  
  const weight = order.items.reduce((sum, i) => sum + i.weight, 0);
  const rate = rates.find(r => r.maxWeight >= weight);
  
  // Need to mock logging
  logger.info('Calculated shipping', { orderId, cost: rate.price });
  
  return rate?.price ?? rates[rates.length - 1].price;
}

// Test is complex and brittle
describe('calculateShippingCost', () => {
  beforeEach(() => {
    jest.mock('./database');
    jest.mock('./shipping-api');
    jest.mock('./config');
    jest.mock('./logger');
  });
  
  it('returns 0 for orders over threshold', async () => {
    db.orders.findById.mockResolvedValue({ items: [{ price: 100, weight: 1 }] });
    config.get.mockReturnValue(50);
    shippingApi.getRates.mockResolvedValue([{ maxWeight: 10, price: 5 }]);
    
    const result = await calculateShippingCost('order-1');
    expect(result).toBe(0);
  });
});
```

### Correct (testable core)

```typescript
// ═══════════════════════════════════════════════════════════
// PURE CALCULATIONS - Easy to test, no mocks needed
// ═══════════════════════════════════════════════════════════

interface ShippingRate {
  maxWeight: number;
  price: number;
}

interface ShippingInput {
  items: Array<{ price: number; weight: number }>;
  freeShippingThreshold: number;
  rates: ShippingRate[];
}

function calculateSubtotal(items: Array<{ price: number }>): number {
  return items.reduce((sum, item) => sum + item.price, 0);
}

function calculateTotalWeight(items: Array<{ weight: number }>): number {
  return items.reduce((sum, item) => sum + item.weight, 0);
}

function selectShippingRate(weight: number, rates: ShippingRate[]): ShippingRate {
  const sortedRates = [...rates].sort((a, b) => a.maxWeight - b.maxWeight);
  return sortedRates.find(r => r.maxWeight >= weight) ?? sortedRates[sortedRates.length - 1];
}

function calculateShipping(input: ShippingInput): number {
  const subtotal = calculateSubtotal(input.items);
  
  // Free shipping logic
  if (subtotal >= input.freeShippingThreshold) {
    return 0;
  }
  
  const weight = calculateTotalWeight(input.items);
  const rate = selectShippingRate(weight, input.rates);
  
  return rate.price;
}

// ═══════════════════════════════════════════════════════════
// TESTS - Simple, fast, no mocks
// ═══════════════════════════════════════════════════════════

describe('calculateShipping', () => {
  const rates = [
    { maxWeight: 5, price: 5 },
    { maxWeight: 10, price: 10 },
    { maxWeight: 20, price: 15 },
  ];

  it('returns 0 for orders over free shipping threshold', () => {
    const result = calculateShipping({
      items: [{ price: 100, weight: 1 }],
      freeShippingThreshold: 50,
      rates,
    });
    
    expect(result).toBe(0);
  });

  it('selects rate based on total weight', () => {
    const result = calculateShipping({
      items: [
        { price: 10, weight: 3 },
        { price: 10, weight: 4 },
      ],
      freeShippingThreshold: 100,
      rates,
    });
    
    expect(result).toBe(10); // 7 lbs → 10 lb tier
  });

  it('uses highest rate for overweight items', () => {
    const result = calculateShipping({
      items: [{ price: 10, weight: 25 }],
      freeShippingThreshold: 100,
      rates,
    });
    
    expect(result).toBe(15); // Over 20 lbs → highest tier
  });
});

// ═══════════════════════════════════════════════════════════
// SHELL - Only this needs integration testing
// ═══════════════════════════════════════════════════════════

async function getShippingCost(orderId: string): Promise<number> {
  const [order, rates, threshold] = await Promise.all([
    db.orders.findById(orderId),
    shippingApi.getRates(order.destination),
    config.get('FREE_SHIPPING_MIN'),
  ]);
  
  const cost = calculateShipping({
    items: order.items,
    freeShippingThreshold: threshold,
    rates,
  });
  
  logger.info('Calculated shipping', { orderId, cost });
  
  return cost;
}
```

### Test Difficulty as Design Feedback

| Test Symptom | Design Problem | Solution |
|--------------|----------------|----------|
| Need to mock database | Logic coupled to persistence | Extract pure calculation |
| Need to mock API client | Logic coupled to external service | Pass data as parameter |
| Need to mock config | Logic coupled to environment | Pass config as parameter |
| Need to mock time | Logic depends on current time | Pass timestamp as parameter |
| Test setup > 20 lines | Too many dependencies | Split into smaller units |
| Tests break on refactor | Testing implementation | Test behavior through public API |

### The Refactoring Pattern

```typescript
// BEFORE: Hard to test
async function hardToTest(id: string) {
  const data = await fetchData(id);      // Needs mock
  const config = getConfig();             // Needs mock
  const result = complexLogic(data, config);
  await saveResult(result);               // Needs mock
  return result;
}

// AFTER: Easy to test
function complexLogic(data: Data, config: Config): Result {
  // All the business logic here - pure and testable
}

async function easyToTest(id: string) {
  const data = await fetchData(id);
  const config = getConfig();
  const result = complexLogic(data, config);  // Test this separately
  await saveResult(result);
  return result;
}
```

### Checklist

- [ ] Can business logic be tested without any mocks? (Should be yes)
- [ ] Are tests under 10 lines of setup? (Should be yes)
- [ ] Do tests run in < 100ms? (Should be yes for unit tests)
- [ ] Do tests survive refactoring? (Should be yes)
