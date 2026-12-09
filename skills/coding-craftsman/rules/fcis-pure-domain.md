---
title: Pure Domain Layer
impact: CRITICAL
tags: functional-core-imperative-shell, architecture, purity, domain-driven-design
---

## Pure Domain Layer

Domain and business logic must be pure—no I/O, no framework dependencies, no side effects.

### The Principle

The "functional core" contains all business rules as pure functions:
- No database calls
- No API requests
- No file system access
- No current time/random values
- No framework-specific code

### Incorrect (impure domain)

```typescript
// domain/order.ts - WRONG: Domain has I/O

class OrderService {
  async calculateTotal(orderId: string): Promise<number> {
    // Domain knows about database (impure!)
    const order = await prisma.order.findUnique({ where: { id: orderId } });
    
    // Domain knows about external API (impure!)
    const taxRate = await fetch('/api/tax-rates').then(r => r.json());
    
    // Domain knows about time (impure!)
    const isHoliday = this.isHolidaySeason(new Date());
    
    const subtotal = order.items.reduce((sum, i) => sum + i.price, 0);
    const tax = subtotal * taxRate;
    const discount = isHoliday ? subtotal * 0.1 : 0;
    
    // Domain does logging (side effect!)
    console.log(`Calculated total for order ${orderId}`);
    
    return subtotal + tax - discount;
  }
}

// Problems:
// 1. Can't test without database/API mocks
// 2. Can't reuse logic in different contexts
// 3. Hard to reason about behavior
// 4. Tied to specific infrastructure
```

### Correct (pure domain)

```typescript
// domain/order.ts - Pure business logic

// Pure types (just data)
interface OrderItem {
  productId: string;
  price: number;
  quantity: number;
}

interface Order {
  id: string;
  items: OrderItem[];
  customerId: string;
}

interface PricingContext {
  taxRate: number;
  isHolidaySeason: boolean;
}

interface OrderTotals {
  subtotal: number;
  tax: number;
  discount: number;
  total: number;
}

// Pure calculation - no I/O, no side effects
function calculateOrderTotals(
  order: Order,
  context: PricingContext
): OrderTotals {
  const subtotal = order.items.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );
  
  const tax = subtotal * context.taxRate;
  const discount = context.isHolidaySeason ? subtotal * 0.1 : 0;
  const total = subtotal + tax - discount;
  
  return { subtotal, tax, discount, total };
}

// Pure validation
function validateOrder(order: Order): ValidationResult {
  const errors: string[] = [];
  
  if (order.items.length === 0) {
    errors.push('Order must have at least one item');
  }
  
  if (order.items.some(i => i.quantity <= 0)) {
    errors.push('All items must have positive quantity');
  }
  
  return {
    isValid: errors.length === 0,
    errors,
  };
}
```

```typescript
// application/order-service.ts - Imperative shell handles I/O

class OrderApplicationService {
  constructor(
    private orderRepo: OrderRepository,
    private taxService: TaxService,
    private dateService: DateService,
  ) {}

  async processOrder(orderId: string): Promise<OrderTotals> {
    // Shell gathers data (I/O)
    const order = await this.orderRepo.findById(orderId);
    const taxRate = await this.taxService.getCurrentRate();
    const isHolidaySeason = this.dateService.isHolidaySeason();
    
    // Shell calls pure domain logic
    const validation = validateOrder(order);
    if (!validation.isValid) {
      throw new ValidationError(validation.errors);
    }
    
    const totals = calculateOrderTotals(order, { taxRate, isHolidaySeason });
    
    // Shell executes effects
    await this.orderRepo.updateTotals(orderId, totals);
    
    return totals;
  }
}
```

### Testing the Pure Domain

```typescript
// Easy to test - no mocks needed!
describe('calculateOrderTotals', () => {
  it('calculates subtotal from items', () => {
    const order = {
      id: '1',
      customerId: 'c1',
      items: [
        { productId: 'p1', price: 100, quantity: 2 },
        { productId: 'p2', price: 50, quantity: 1 },
      ],
    };
    const context = { taxRate: 0.1, isHolidaySeason: false };
    
    const result = calculateOrderTotals(order, context);
    
    expect(result.subtotal).toBe(250);
    expect(result.tax).toBe(25);
    expect(result.total).toBe(275);
  });

  it('applies holiday discount', () => {
    const order = { id: '1', customerId: 'c1', items: [{ productId: 'p1', price: 100, quantity: 1 }] };
    const context = { taxRate: 0, isHolidaySeason: true };
    
    const result = calculateOrderTotals(order, context);
    
    expect(result.discount).toBe(10);
  });
});
```

### What Belongs Where

| Pure Domain | Imperative Shell |
|-------------|------------------|
| Business rules | Database queries |
| Validations | API calls |
| Calculations | File I/O |
| State transitions | Logging |
| Domain events | Sending emails |
| Entity behavior | Current time |

### Purity Checklist

- [ ] Does domain code import database/ORM? (Should not)
- [ ] Does domain code use `fetch` or `axios`? (Should not)
- [ ] Does domain code call `new Date()` or `Math.random()`? (Should not)
- [ ] Does domain code have `async`/`await`? (Generally should not)
- [ ] Can domain code be tested without mocking? (Should yes)
