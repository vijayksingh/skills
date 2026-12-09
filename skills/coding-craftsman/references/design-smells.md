# Design Smells

Detect problems early. Know when to act immediately vs. when to pause and align.

## Table of Contents

- [Smell Detection](#smell-detection)
- [Act vs Pause Threshold](#act-vs-pause-threshold)
- [Smell Catalog with Examples](#smell-catalog-with-examples)

---

## Smell Detection

Watch for these patterns as you code:

| Smell | Signal | Impact |
|-------|--------|--------|
| **Scattered Conditionals** | Same logic check in 3+ places | Shotgun surgery on changes |
| **God Components** | Very large component (around 150+ lines) | Hard to test, hard to reason |
| **Inline Logic in JSX** | `onClick={() => { /* 10 lines */ }}` | Untestable, hard to read |
| **Leaky Boundaries** | Domain code knows HTTP status codes | Coupling across layers |
| **Shotgun Surgery** | One requirement touches 5+ files | Poor cohesion |
| **Feature Envy** | Function uses more of another class's data | Logic in wrong place |
| **Primitive Obsession** | Passing `userId: string` everywhere | Missing domain type |
| **Long Parameter Lists** | Function with 5+ parameters | Missing abstraction |

---

## Act vs Pause Threshold

### ACT and Report (Local Cleanup)

Perform "clean as you go" refactors and report afterward:

- Extracting inline logic to a named handler **within the same file**
- Applying an existing pattern (like a Zod schema) where one was missing
- Breaking down a large component into smaller components **within the same file**
- Renaming for clarity
- Extracting a pure calculation from mixed code

**Communication:** "I've implemented the change. As part of this, I also extracted the inline onClick handler to a named `handleSubmit` function to make the component easier to read."

### PAUSE and Ask (Architectural Impact)

Stop and seek alignment before proceeding:

- Refactor will touch files **outside the immediate scope**
- Changes a **shared abstraction, hook, or type definition**
- Introduces a **new architectural pattern** (e.g., "I think this is our first Strategy Pattern")
- Contradicts an **existing pattern** the team relies on
- Creates a new **shared utility or service**
- Modifies **test infrastructure**

**Communication:** "Before I proceed, I'd like to align on an approach. This change would introduce [pattern] which we haven't used before. The benefit is [X], but it means [Y]. Should I proceed?"

---

## Smell Catalog with Examples

### Scattered Conditionals

**Signal:** Adding the same `if` check in multiple places.

```typescript
// BAD: Premium check scattered everywhere
// file: cart.tsx
if (user.isPremium) { applyDiscount(cart); }

// file: checkout.tsx  
if (user.isPremium) { showPremiumBanner(); }

// file: shipping.tsx
if (user.isPremium) { enableFreeShipping(); }

// Adding a new tier requires finding all these checks!
```

```typescript
// GOOD: Strategy pattern centralizes the logic
// file: user-tier-strategy.ts
const tierStrategies = {
  premium: {
    getDiscount: () => 0.2,
    showBanner: true,
    freeShipping: true,
  },
  standard: {
    getDiscount: () => 0,
    showBanner: false,
    freeShipping: false,
  },
};

export function getUserTierStrategy(user: User) {
  return tierStrategies[user.tier] ?? tierStrategies.standard;
}

// All files use:
const strategy = getUserTierStrategy(user);
if (strategy.freeShipping) { /* ... */ }
```

---

### God Components

**Signal:** Very large component with multiple responsibilities.

```typescript
// BAD: God component (300+ lines)
function OrderPage() {
  // 20 lines of state
  const [order, setOrder] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  // ... 15 more state variables

  // 50 lines of effects
  useEffect(() => { /* fetch order */ }, []);
  useEffect(() => { /* sync with URL */ }, []);
  useEffect(() => { /* analytics */ }, []);

  // 30 lines of handlers
  const handleSubmit = () => { /* ... */ };
  const handleCancel = () => { /* ... */ };
  
  // 100 lines of calculations
  const total = /* ... */;
  const isValid = /* ... */;
  
  // 100 lines of JSX
  return (/* massive render */);
}
```

```typescript
// GOOD: Split by responsibility
function OrderPage() {
  return (
    <OrderProvider>
      <OrderHeader />
      <OrderItems />
      <OrderSummary />
      <OrderActions />
    </OrderProvider>
  );
}

// Custom hook encapsulates data fetching
function useOrder(orderId: string) {
  const { data, isLoading, error } = useQuery(['order', orderId], fetchOrder);
  return { order: data, isLoading, error };
}

// Pure calculations extracted
function calculateOrderSummary(order: Order) {
  const subtotal = order.items.reduce((s, i) => s + i.price * i.qty, 0);
  const tax = subtotal * 0.1;
  return { subtotal, tax, total: subtotal + tax };
}
```

---

### Inline Logic in JSX

**Signal:** Complex logic inside event handlers or render.

```typescript
// BAD: Logic buried in JSX
<button
  onClick={() => {
    if (!isValid) {
      setError('Invalid form');
      return;
    }
    setIsLoading(true);
    api.submit(form)
      .then(() => {
        setIsLoading(false);
        navigate('/success');
      })
      .catch((e) => {
        setIsLoading(false);
        setError(e.message);
      });
  }}
>
  Submit
</button>
```

```typescript
// GOOD: Named handler, logic extracted
const handleSubmit = useCallback(async () => {
  if (!isValid) {
    setError('Invalid form');
    return;
  }
  
  setIsLoading(true);
  try {
    await api.submit(form);
    navigate('/success');
  } catch (e) {
    setError(e.message);
  } finally {
    setIsLoading(false);
  }
}, [isValid, form, navigate]);

<button onClick={handleSubmit}>Submit</button>
```

---

### Leaky Boundaries

**Signal:** Domain logic knows about infrastructure details.

```typescript
// BAD: Domain knows about HTTP
function processOrder(order: Order) {
  if (order.httpStatus === 404) { // HTTP in domain!
    throw new OrderNotFoundError();
  }
  return calculateTotal(order);
}

// BAD: Component knows about API shape
function UserProfile({ user }) {
  // Component shouldn't know API returns { data: { attributes: { ... } } }
  const name = user.data.attributes.firstName;
}
```

```typescript
// GOOD: Clean boundaries with mapping at edges
// API layer maps to domain types
async function fetchOrder(id: string): Promise<Order> {
  const response = await api.get(`/orders/${id}`);
  if (response.status === 404) {
    throw new OrderNotFoundError(id);
  }
  return mapApiResponseToOrder(response.data);
}

// Domain only sees domain types
function processOrder(order: Order) {
  return calculateTotal(order);
}

// Component receives clean props
function UserProfile({ name, email }: UserProfileProps) {
  return <div>{name}</div>;
}
```

---

### Shotgun Surgery

**Signal:** One change requires editing many files.

```typescript
// BAD: Adding a new user field requires changes in:
// - User type definition
// - API response mapper
// - Form component
// - Validation schema
// - Display component
// - Test fixtures
// - API mock
// = 7 files for one field!
```

```typescript
// GOOD: Centralized with derived types
// types/user.ts - Single source of truth
export const userSchema = z.object({
  id: z.string(),
  name: z.string(),
  email: z.string().email(),
  // Add new field here only
});

export type User = z.infer<typeof userSchema>;
export type UserFormData = Pick<User, 'name' | 'email'>;

// Validation, types, and form all derive from schema
// Adding a field = 1-2 files max
```

---

### Primitive Obsession

**Signal:** Passing primitive types where domain concepts exist.

```typescript
// BAD: Primitives everywhere
function createOrder(
  userId: string,      // Which string format?
  productId: string,   // Same type as userId?
  quantity: number,    // Can be negative?
  price: number        // In cents or dollars?
) { /* ... */ }

// Easy to mix up: createOrder(productId, userId, ...) compiles fine!
```

```typescript
// GOOD: Domain types
type UserId = string & { readonly brand: unique symbol };
type ProductId = string & { readonly brand: unique symbol };
type Quantity = number & { readonly brand: unique symbol };
type Money = { amount: number; currency: string };

function createOrder(
  userId: UserId,
  productId: ProductId,
  quantity: Quantity,
  price: Money
) { /* ... */ }

// Compile error if you mix up userId and productId!
```
