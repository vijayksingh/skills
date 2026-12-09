---
title: Open/Closed Principle
impact: MEDIUM
tags: solid, architecture, extensibility, polymorphism
---

## Open/Closed Principle (OCP)

Software entities should be open for extension but closed for modification.

### The Principle

- **Open for extension**: You can add new behavior
- **Closed for modification**: You don't change existing code

Add new features by adding new code, not by changing existing code.

### Incorrect (modification required)

```typescript
// Every new payment method requires modifying this function
function processPayment(payment: Payment): PaymentResult {
  if (payment.type === 'credit_card') {
    // Credit card processing logic
    const card = validateCard(payment.cardNumber);
    return chargeCard(card, payment.amount);
  } 
  else if (payment.type === 'paypal') {
    // PayPal processing logic
    const account = connectPayPal(payment.email);
    return chargePayPal(account, payment.amount);
  }
  else if (payment.type === 'crypto') {
    // Crypto processing logic - ADDED by modifying existing code!
    const wallet = connectWallet(payment.walletAddress);
    return chargeCrypto(wallet, payment.amount);
  }
  // Adding Apple Pay? Modify this function again...
  
  throw new Error(`Unknown payment type: ${payment.type}`);
}
```

### Correct (extension without modification)

```typescript
// Interface defines the contract
interface PaymentProcessor {
  type: string;
  process(payment: Payment): Promise<PaymentResult>;
}

// Each payment type is a separate implementation
class CreditCardProcessor implements PaymentProcessor {
  type = 'credit_card';
  
  async process(payment: Payment): Promise<PaymentResult> {
    const card = validateCard(payment.cardNumber);
    return chargeCard(card, payment.amount);
  }
}

class PayPalProcessor implements PaymentProcessor {
  type = 'paypal';
  
  async process(payment: Payment): Promise<PaymentResult> {
    const account = await connectPayPal(payment.email);
    return chargePayPal(account, payment.amount);
  }
}

// Adding crypto? Just add a new class - no modification needed!
class CryptoProcessor implements PaymentProcessor {
  type = 'crypto';
  
  async process(payment: Payment): Promise<PaymentResult> {
    const wallet = await connectWallet(payment.walletAddress);
    return chargeCrypto(wallet, payment.amount);
  }
}

// Payment service is CLOSED for modification
class PaymentService {
  private processors: Map<string, PaymentProcessor>;
  
  constructor(processors: PaymentProcessor[]) {
    this.processors = new Map(processors.map(p => [p.type, p]));
  }
  
  async processPayment(payment: Payment): Promise<PaymentResult> {
    const processor = this.processors.get(payment.type);
    if (!processor) {
      throw new Error(`No processor for: ${payment.type}`);
    }
    return processor.process(payment);
  }
}

// Usage - extend by adding, not modifying
const paymentService = new PaymentService([
  new CreditCardProcessor(),
  new PayPalProcessor(),
  new CryptoProcessor(),
  // Add new processors here - PaymentService unchanged!
]);
```

### Functional Approach (Strategy Pattern)

```typescript
// Define strategy type
type PriceCalculator = (basePrice: number, context: PricingContext) => number;

// Each strategy is a function
const standardPricing: PriceCalculator = (price) => price;

const premiumDiscount: PriceCalculator = (price) => price * 0.85;

const bulkDiscount: PriceCalculator = (price, ctx) => 
  ctx.quantity > 10 ? price * 0.9 : price;

const holidaySale: PriceCalculator = (price, ctx) =>
  ctx.isHoliday ? price * 0.8 : price;

// Compose strategies - open for extension
function createPricingPipeline(...strategies: PriceCalculator[]): PriceCalculator {
  return (basePrice, context) =>
    strategies.reduce((price, strategy) => strategy(price, context), basePrice);
}

// Usage - add strategies without modifying pipeline logic
const calculatePrice = createPricingPipeline(
  premiumDiscount,
  bulkDiscount,
  holidaySale,
  // Add new strategies here!
);
```

### React Example

```typescript
// BAD: Adding notification types requires modifying component
function NotificationBanner({ notification }) {
  if (notification.type === 'success') {
    return <div className="success">{notification.message}</div>;
  }
  if (notification.type === 'error') {
    return <div className="error">{notification.message}</div>;
  }
  if (notification.type === 'warning') {
    // Added by modifying!
    return <div className="warning">{notification.message}</div>;
  }
}

// GOOD: Open for extension via configuration
interface NotificationConfig {
  className: string;
  icon: React.ComponentType;
}

const notificationTypes: Record<string, NotificationConfig> = {
  success: { className: 'success', icon: CheckIcon },
  error: { className: 'error', icon: ErrorIcon },
  warning: { className: 'warning', icon: WarningIcon },
  // Add new types here - component unchanged!
};

function NotificationBanner({ notification }) {
  const config = notificationTypes[notification.type];
  if (!config) return null;
  
  const Icon = config.icon;
  return (
    <div className={config.className}>
      <Icon />
      {notification.message}
    </div>
  );
}
```

### When to Apply OCP

| Situation | Action |
|-----------|--------|
| Adding 3rd variant of same pattern | Extract to strategy/plugin |
| Modifying switch/if-else for new case | Consider polymorphism |
| Configuration keeps growing | Use registry/map pattern |
| Feature flags multiplying | Consider feature modules |

### When NOT to Apply

- One-off special cases (YAGNI)
- Stable code that rarely changes
- When abstraction is more complex than the conditional
- Simple 2-3 case switches that are unlikely to grow

### Checklist

- [ ] Can new behavior be added without modifying existing code?
- [ ] Are variations handled through composition/configuration?
- [ ] Is the extension point (interface/type) well-defined?
- [ ] Does adding a feature require only adding files, not changing them?
