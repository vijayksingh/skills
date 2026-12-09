---
title: Dependency Injection for Purity
impact: HIGH
tags: functional-core-imperative-shell, testing, architecture, dependencies
---

## Dependency Injection for Purity

Inject I/O dependencies to keep the core pure and testable. Don't reach out for dependencies—receive them.

### The Principle

Instead of functions reaching out to get what they need (impure), have the shell pass everything in (pure).

```
Impure: function uses global/imported dependency
Pure:   function receives dependency as parameter
```

### Incorrect (hidden dependencies)

```typescript
// Hidden dependencies make this impure and untestable
import { db } from './database';
import { emailService } from './email';
import { config } from './config';

async function processOrder(orderId: string) {
  // Hidden dependency on database
  const order = await db.orders.findById(orderId);
  
  // Hidden dependency on config
  const taxRate = config.get('TAX_RATE');
  
  // Business logic
  const total = order.items.reduce((sum, i) => sum + i.price, 0);
  const tax = total * taxRate;
  
  // Hidden dependency on email service
  await emailService.send(order.customerEmail, `Your total is ${total + tax}`);
  
  return { total, tax };
}

// Testing requires mocking modules - painful!
jest.mock('./database');
jest.mock('./email');
jest.mock('./config');
```

### Correct (explicit dependencies)

```typescript
// ═══════════════════════════════════════════════════════════
// INTERFACES - Define what we need (ports)
// ═══════════════════════════════════════════════════════════

interface OrderRepository {
  findById(id: string): Promise<Order>;
  save(order: Order): Promise<void>;
}

interface EmailService {
  send(to: string, subject: string, body: string): Promise<void>;
}

interface PricingConfig {
  taxRate: number;
  discountThreshold: number;
}

// ═══════════════════════════════════════════════════════════
// PURE DOMAIN - No dependencies, just logic
// ═══════════════════════════════════════════════════════════

function calculateOrderTotal(order: Order, config: PricingConfig) {
  const subtotal = order.items.reduce((sum, i) => sum + i.price * i.quantity, 0);
  const discount = subtotal > config.discountThreshold ? 0.1 : 0;
  const discountedSubtotal = subtotal * (1 - discount);
  const tax = discountedSubtotal * config.taxRate;
  
  return {
    subtotal,
    discount: subtotal * discount,
    tax,
    total: discountedSubtotal + tax,
  };
}

function formatOrderEmail(order: Order, totals: OrderTotals): string {
  return `Dear ${order.customerName}, your order total is $${totals.total.toFixed(2)}`;
}

// ═══════════════════════════════════════════════════════════
// APPLICATION SERVICE - Dependencies injected
// ═══════════════════════════════════════════════════════════

class OrderService {
  constructor(
    private orderRepo: OrderRepository,
    private emailService: EmailService,
    private config: PricingConfig,
  ) {}

  async processOrder(orderId: string): Promise<OrderTotals> {
    // Use injected repository
    const order = await this.orderRepo.findById(orderId);
    
    // Use pure calculation with injected config
    const totals = calculateOrderTotal(order, this.config);
    
    // Use injected email service
    const emailBody = formatOrderEmail(order, totals);
    await this.emailService.send(
      order.customerEmail,
      'Order Confirmation',
      emailBody
    );
    
    return totals;
  }
}
```

### Easy Testing

```typescript
// Test pure functions directly - no mocks!
describe('calculateOrderTotal', () => {
  const config = { taxRate: 0.1, discountThreshold: 100 };
  
  it('calculates tax correctly', () => {
    const order = { items: [{ price: 50, quantity: 1 }] };
    const result = calculateOrderTotal(order, config);
    expect(result.tax).toBe(5);
  });
  
  it('applies discount over threshold', () => {
    const order = { items: [{ price: 150, quantity: 1 }] };
    const result = calculateOrderTotal(order, config);
    expect(result.discount).toBe(15);
  });
});

// Test service with simple test doubles
describe('OrderService', () => {
  it('sends confirmation email', async () => {
    const mockRepo = { findById: jest.fn().mockResolvedValue(testOrder) };
    const mockEmail = { send: jest.fn().mockResolvedValue(undefined) };
    const config = { taxRate: 0.1, discountThreshold: 100 };
    
    const service = new OrderService(mockRepo, mockEmail, config);
    await service.processOrder('order-1');
    
    expect(mockEmail.send).toHaveBeenCalledWith(
      testOrder.customerEmail,
      'Order Confirmation',
      expect.any(String)
    );
  });
});
```

### Functional Approach (Higher-Order Functions)

```typescript
// For simpler cases, use higher-order functions
type FetchOrder = (id: string) => Promise<Order>;
type SendEmail = (to: string, body: string) => Promise<void>;

function createOrderProcessor(
  fetchOrder: FetchOrder,
  sendEmail: SendEmail,
  config: PricingConfig
) {
  return async (orderId: string) => {
    const order = await fetchOrder(orderId);
    const totals = calculateOrderTotal(order, config);
    await sendEmail(order.customerEmail, formatOrderEmail(order, totals));
    return totals;
  };
}

// Usage
const processOrder = createOrderProcessor(
  (id) => db.orders.findById(id),
  (to, body) => emailService.send(to, 'Order Confirmation', body),
  { taxRate: 0.1, discountThreshold: 100 }
);

// Testing - just pass different functions
const testProcessor = createOrderProcessor(
  async () => testOrder,
  async () => {},
  testConfig
);
```

### Injection Patterns

| Pattern | When to Use |
|---------|-------------|
| Constructor injection | Classes with multiple methods sharing deps |
| Parameter injection | Single functions, simple cases |
| Higher-order functions | Functional style, composable |
| Reader monad | Advanced FP, many dependencies |

### Checklist

- [ ] Are dependencies received, not imported? (Should be received)
- [ ] Can you swap implementations easily? (Should be yes)
- [ ] Are interfaces defined for external dependencies? (Should be yes)
- [ ] Can you test without module mocking? (Should be yes)
