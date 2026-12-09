---
title: Wrong Abstraction
impact: CRITICAL
tags: craftsman, abstraction, duplication, refactoring, technical-debt
---

## Wrong Abstraction

Duplication is far cheaper than the wrong abstraction.

### The Principle

The cost of the wrong abstraction is higher than the cost of duplication:

- **Duplication**: Linear cost (N copies = N * change cost)
- **Wrong abstraction**: Exponential cost (every use case fights the abstraction)

**Sandi Metz:** "Prefer duplication over the wrong abstraction."

### The Wrong Abstraction Lifecycle

```
1. Developer sees duplication
2. Creates abstraction
3. New use case doesn't quite fit
4. Adds parameter/flag to handle it
5. Another use case, another flag
6. Abstraction becomes unmaintainable
7. Everyone is afraid to touch it
8. New duplication appears anyway (bypassing the abstraction)
```

### Incorrect (wrong abstraction)

```typescript
// Started simple: render a button
function Button({ label, onClick }) {
  return <button onClick={onClick}>{label}</button>;
}

// "Let's make it reusable!" - The wrong abstraction begins
function Button({
  label,
  onClick,
  variant = 'primary',   // Added for secondary buttons
  size = 'medium',       // Added for sizes
  icon,                  // Added for icon buttons
  loading = false,       // Added for async actions
  as = 'button',         // Added for link buttons
  href,                  // Added when as='a'
}) {
  // Branching grows as combinations multiply
}

// Every new use case adds another prop
// No one understands all the interactions
// Tests are nightmare - exponential combinations
// New developers just make a new button component anyway
```

### Correct (accept duplication, extract when clear)

```typescript
// Primary button - simple, focused
function PrimaryButton({ children, onClick, disabled }: PrimaryButtonProps) {
  return (
    <button 
      className="btn-primary" 
      onClick={onClick} 
      disabled={disabled}
    >
      {children}
    </button>
  );
}

// Icon button - different component, not a prop
function IconButton({ icon, onClick, label }: IconButtonProps) {
  return (
    <button className="btn-icon" onClick={onClick} aria-label={label}>
      <Icon name={icon} />
    </button>
  );
}

// Link styled as button - composition, not configuration
function ButtonLink({ href, children }: ButtonLinkProps) {
  return (
    <a href={href} className="btn-primary">
      {children}
    </a>
  );
}

// Loading button - handles its own complexity
function LoadingButton({ loading, children, onClick }: LoadingButtonProps) {
  return (
    <button onClick={onClick} disabled={loading}>
      {loading ? <Spinner /> : children}
    </button>
  );
}

// Some duplication? Yes. But each is:
// - Easy to understand
// - Easy to test
// - Easy to modify without breaking others
// - Easy to delete
```

### Signs You Have the Wrong Abstraction

| Signal | Meaning |
|--------|---------|
| Boolean parameters | Different behaviors crammed together |
| `type` or `variant` props | Multiple components in disguise |
| Comments explaining parameter interactions | Too complex |
| Tests for combinations, not behaviors | Exponential complexity |
| "Don't touch it, it works" | Fear-driven development |
| New code bypasses the abstraction | Abstraction doesn't serve its purpose |

### Recovery: Inline and Re-extract

When you have the wrong abstraction, the fix is:

1. **Inline** the abstraction back to duplication
2. **Observe** the actual patterns in the duplicated code
3. **Re-extract** (maybe) with better understanding

```typescript
// STEP 1: You have a wrong abstraction
function processEntity(entity: Entity, type: 'user' | 'product' | 'order') {
  if (type === 'user') {
    // 30 lines of user-specific logic
  } else if (type === 'product') {
    // 25 lines of product-specific logic  
  } else if (type === 'order') {
    // 40 lines of order-specific logic
  }
}

// STEP 2: Inline it - embrace the duplication
function processUser(user: User) {
  // 30 lines - now clearly visible
}

function processProduct(product: Product) {
  // 25 lines - now clearly visible
}

function processOrder(order: Order) {
  // 40 lines - now clearly visible
}

// STEP 3: Now you can see what's ACTUALLY shared
// Maybe it's just: validation → transform → save
// Extract only the truly shared part:
function validateAndSave<T>(entity: T, validate: (e: T) => boolean, save: (e: T) => Promise<void>) {
  if (!validate(entity)) throw new ValidationError();
  return save(entity);
}
```

### Decision: Duplication vs. Abstraction

```
Is the duplication bothering you?
│
├─ Do the duplicates change for the SAME reason?
│   ├─ No → Keep duplicated (they're not the same thing)
│   └─ Yes → Continue...
│       │
│       ├─ Can you name the abstraction clearly?
│       │   ├─ No → Keep duplicated (you don't understand it yet)
│       │   └─ Yes → Continue...
│       │       │
│       │       ├─ Would abstraction add parameters/flags?
│       │       │   ├─ Yes → Keep duplicated (wrong shape)
│       │       │   └─ No → Abstract it ✓
│       │       │
│       │       └─ Would abstraction be simpler than duplication?
│       │           ├─ No → Keep duplicated
│       │           └─ Yes → Abstract it ✓
│
└─ No → Leave it alone
```

### Checklist

- [ ] Am I adding a boolean/enum parameter? (Probably wrong abstraction)
- [ ] Can I explain the abstraction in one sentence? (If not, don't create it)
- [ ] Will this abstraction serve future use cases? (Don't guess—wait and see)
- [ ] Is the abstraction simpler than the duplicated code? (If not, don't bother)
- [ ] Would I be happy to maintain this in 6 months? (If not, keep it simple)
