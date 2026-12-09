# Design Wisdom

Thinking lenses for every design decision. These aren't steps—they're perspectives.

## Table of Contents

- [The Separation Instinct](#the-separation-instinct)
- [The Abstraction Compass](#the-abstraction-compass)
- [The Refactor Decision](#the-refactor-decision)
- [The Event-Driven Mindset](#the-event-driven-mindset)
- [The Component Health Check](#the-component-health-check)
- [The Naming Instinct](#the-naming-instinct)
- [The Deletion Test](#the-deletion-test)

---

## The Separation Instinct

**Business Logic ≠ UI Logic ≠ Data Access**

| Layer | Responsibility | Characteristics |
|-------|---------------|-----------------|
| **Domain/Business Logic** | Pure calculations | No I/O, no framework dependencies. Lives in services/utilities/hooks. |
| **Application Logic** | Orchestration | Coordinates domain + infrastructure. Handles actions (API calls, state mutations). Thin glue layer. |
| **Presentation Logic** | Rendering | Receives props, emits events. Doesn't know where data came from. |

**The Test:** Can you unit test your business logic without mocking HTTP clients or databases?

```typescript
// BAD: Business logic mixed with infrastructure
async function calculateDiscount(userId: string) {
  const user = await fetch(`/api/users/${userId}`); // I/O in calculation
  return user.isPremium ? 0.2 : 0.1;
}

// GOOD: Pure calculation, I/O at boundary
function calculateDiscount(user: User): number {
  return user.isPremium ? 0.2 : 0.1;
}

async function getDiscountForUser(userId: string) {
  const user = await fetchUser(userId); // I/O in orchestration layer
  return calculateDiscount(user);
}
```

---

## The Abstraction Compass

### When to Abstract

- **3rd instance of duplication** (Rule of Three)
- **Logic scattered across boundaries** (mixing concerns)
- **Conditional complexity > 5 branches** (strategy pattern time)

### When NOT to Abstract

- **Solving a problem you don't have yet** (YAGNI)
- **Two things look similar but change for different reasons** (false similarity)
- **Abstraction would be harder to understand than duplication** (clarity > DRY)

**Remember:** Duplication is far cheaper than the wrong abstraction.

```typescript
// FALSE SIMILARITY - Don't abstract!
// These look similar but change for different reasons:
function formatUserName(user) { return `${user.first} ${user.last}`; }
function formatProductName(product) { return `${product.brand} ${product.model}`; }

// TRUE DUPLICATION - Consider abstracting after 3rd instance
// All of these share the same business rule:
function calculateTax(amount) { return amount * 0.1; }
function calculateShipping(amount) { return amount * 0.1; } // Same rate? Suspicious...
function calculateHandling(amount) { return amount * 0.1; } // 3rd instance = abstract
```

---

## The Refactor Decision

### Refactor Now When

- Adding the 3rd conditional in different places for one logical change
- Touching > 3 files for what feels like "one thing"
- Creating a very large component
- Tests are becoming hard to write
- Breaking existing patterns/boundaries

### Ship with Debt When

- Change is small and localized to 1-2 files
- No new abstractions needed
- Velocity is critical (create a tech debt ticket)
- Uncertain about future requirements (wait for clarity)

**The Kent Beck Mantra:** "Make the change easy (this might be hard), then make the easy change."

---

## The Event-Driven Mindset

| Concept | Definition | Example |
|---------|------------|---------|
| **Command** | Intent to do something | `PlaceOrder` |
| **Event** | Something that happened (immutable fact) | `OrderPlaced` |
| **Query** | Read current state | `GetOrderStatus` |

Events are immutable facts. This thinking naturally separates pure logic (events) from side effects (handling events).

```typescript
// Command handler (imperative shell)
async function handlePlaceOrder(command: PlaceOrderCommand) {
  const order = createOrder(command); // pure
  const event = { type: 'OrderPlaced', order, timestamp: Date.now() };
  await eventStore.append(event); // action
  await notifyCustomer(event); // action
}

// Event-sourced state (pure calculation)
function calculateOrderTotal(events: OrderEvent[]): number {
  return events
    .filter(e => e.type === 'ItemAdded')
    .reduce((sum, e) => sum + e.item.price, 0);
}
```

---

## The Component Health Check

Ask these questions about every component:

| Question | If No... |
|----------|----------|
| Does it have **one reason to change**? | Split by responsibility (SRP) |
| Is **business logic in services/hooks**, not JSX? | Extract to custom hook or service |
| Is **validation in schemas**, not inline checks? | Move to Zod/Yup schema |
| Is it compact for its job? | Split into sub-components |
| Does it **receive data and emit events** only? | It's doing too much |

```typescript
// BAD: Component doing too much
function OrderPage() {
  const [order, setOrder] = useState(null);
  
  useEffect(() => {
    fetch('/api/order').then(r => r.json()).then(setOrder); // data fetching
  }, []);
  
  const total = order?.items.reduce((s, i) => s + i.price, 0) || 0; // calculation
  const isValid = total > 0 && order?.items.length > 0; // validation
  
  return (/* 200 lines of JSX */);
}

// GOOD: Separated concerns
function OrderPage() {
  const { order, isLoading } = useOrder(); // data fetching in hook
  const { total, isValid } = useOrderCalculations(order); // calculations in hook
  
  if (isLoading) return <Spinner />;
  return <OrderView order={order} total={total} isValid={isValid} />;
}
```

---

## The Naming Instinct

Names reveal understanding. If you can't name it clearly, it's doing too much.

| Bad | Good | Why |
|-----|------|-----|
| `processOrder()` | `calculateOrderTotal(order)` | Clear it's a pure calculation |
| `handleData()` | `submitOrderToAPI(order)` | Clear it's an action with side effect |
| `doStuff()` | `validateAndSaveUser(user)` | At least honest it does two things (split it) |
| `utils.js` | `pricing-calculations.ts` | Domain-specific, discoverable |
| `helpers/` | `services/order-service.ts` | Clear responsibility |

**Naming Pattern:**
- `calculate*`, `compute*`, `derive*` → Pure calculation
- `fetch*`, `save*`, `submit*`, `send*` → Action with I/O
- `handle*` → Event handler (orchestration)
- `use*` → React hook

---

## The Deletion Test

**Can I delete this feature by removing files, or must I excavate conditionals?**

```typescript
// BAD: Feature buried in conditionals
function PricingDisplay({ user, product }) {
  let price = product.basePrice;
  if (user.isPremium) price *= 0.8; // premium discount
  if (product.isOnSale) price *= 0.9; // sale discount
  if (user.region === 'EU') price *= 1.2; // EU pricing
  // Deleting "premium discount" requires finding all isPremium checks
  return <Price value={price} />;
}

// GOOD: Feature isolated in module
// To delete premium pricing: delete premium-pricing.ts, remove import
import { applyPremiumDiscount } from './pricing/premium-pricing';
import { applySaleDiscount } from './pricing/sale-pricing';
import { applyRegionalPricing } from './pricing/regional-pricing';

function calculateFinalPrice(user, product) {
  return pipe(
    product.basePrice,
    price => applyPremiumDiscount(price, user),
    price => applySaleDiscount(price, product),
    price => applyRegionalPricing(price, user)
  );
}
```

**Code should be easy to delete, not easy to extend.**
