---
title: Rule of Three
impact: HIGH
tags: craftsman, abstraction, duplication, refactoring, timing
---

## Rule of Three

Don't abstract until you see the pattern three times.

### The Principle

1. **First time**: Just write it
2. **Second time**: Note the duplication, but write it again
3. **Third time**: Now you have enough information to abstract correctly

**Why wait?** Two instances rarely give you enough information about what varies and what stays the same.

### The Danger of Early Abstraction

```typescript
// After seeing TWO instances, you might create this:
function formatEntity(entity: { name: string; id: string }) {
  return `${entity.name} (${entity.id})`;
}

// Used for users and products - looks great!
formatEntity(user);    // "Alice (user-123)"
formatEntity(product); // "Widget (prod-456)"

// But then the THIRD instance reveals the truth:
// Orders need different formatting!
formatEntity(order);   // "Order-789 (ord-789)" - Wrong! Should be "Order #789"

// Now you have to either:
// 1. Add special cases to formatEntity (coupling)
// 2. Change all existing usages (shotgun surgery)
// 3. Delete the abstraction (wasted effort)
```

### Incorrect (abstracted too early)

```typescript
// After seeing similar code TWICE, developer abstracts:

// First usage: user validation
if (!user.email || !user.email.includes('@')) {
  throw new ValidationError('Invalid email');
}

// Second usage: contact validation  
if (!contact.email || !contact.email.includes('@')) {
  throw new ValidationError('Invalid email');
}

// "I see a pattern!" - Creates abstraction after only 2 instances
function validateEmail(entity: { email?: string }) {
  if (!entity.email || !entity.email.includes('@')) {
    throw new ValidationError('Invalid email');
  }
}

// Then third usage appears - customer from external API
// Has email but different structure and different validation rules:
// - External emails are already validated
// - Need to check verified flag instead
// - Error messages need to be different

// The abstraction doesn't fit! Now it's a liability.
```

### Correct (wait for three instances)

```typescript
// First instance: Write it directly
function validateUser(user: User) {
  if (!user.email || !user.email.includes('@')) {
    throw new ValidationError('User email is invalid');
  }
  // other validations...
}

// Second instance: Note duplication, but write it again
function validateContact(contact: Contact) {
  // Similar to user validation - note this for future
  if (!contact.email || !contact.email.includes('@')) {
    throw new ValidationError('Contact email is invalid');
  }
  // other validations...
}

// Third instance: NOW we have enough information
function validateLead(lead: Lead) {
  // This is the third time - pattern is clear
  if (!lead.email || !lead.email.includes('@')) {
    throw new ValidationError('Lead email is invalid');
  }
}

// NOW abstract - we understand the pattern
function isValidEmail(email: string | undefined): boolean {
  return !!email && email.includes('@');
}

// Refactor all three to use it
function validateUser(user: User) {
  if (!isValidEmail(user.email)) {
    throw new ValidationError('User email is invalid');
  }
}

function validateContact(contact: Contact) {
  if (!isValidEmail(contact.email)) {
    throw new ValidationError('Contact email is invalid');
  }
}

function validateLead(lead: Lead) {
  if (!isValidEmail(lead.email)) {
    throw new ValidationError('Lead email is invalid');
  }
}

// Notice: error messages stay specific (not abstracted)
// because each context needs different messaging
```

### What You Learn from the Third Instance

| After 2 Instances | After 3 Instances |
|-------------------|-------------------|
| "These look similar" | "This is truly the same" |
| Guess at abstraction shape | Know the actual shape |
| Might abstract wrong things | Abstract the right things |
| Don't know what varies | Know what's fixed vs. varies |

### Decision Framework

```
Seeing duplication?
│
├─ Is this the 3rd+ instance?
│   ├─ No → Leave it duplicated (note for later)
│   └─ Yes → Continue evaluation...
│       │
│       ├─ Do all instances change for the SAME reason?
│       │   ├─ No → Don't abstract (false similarity)
│       │   └─ Yes → Abstract it ✓
│       │
│       └─ Would abstraction be SIMPLER than duplication?
│           ├─ No → Keep duplicated (clarity > DRY)
│           └─ Yes → Abstract it ✓
```

### Exceptions: When to Abstract Earlier

| Situation | Why It's OK |
|-----------|-------------|
| Established pattern in codebase | You have info from past experience |
| Well-known design pattern | Pattern is proven (e.g., Repository) |
| Framework/library convention | Following documented best practice |
| Copy-paste from same source | Single source of truth needed |

### When Three Isn't Enough

Sometimes even three instances aren't enough:

```typescript
// Three formatters that look similar:
formatUserName(user)      // "Alice Smith"
formatProductTitle(prod)  // "Widget Pro"
formatCompanyName(co)     // "Acme Inc."

// But they're NOT the same:
// - User names: "First Last" or "Last, First" based on locale
// - Product titles: May include trademark symbols
// - Company names: Legal suffixes matter (Inc., LLC, Ltd.)

// These will diverge - don't abstract!
```

### Checklist

- [ ] Is this truly the 3rd+ instance? (Not 2nd)
- [ ] Do they change for the same business reason?
- [ ] Would a new developer understand the abstraction?
- [ ] Is the abstraction simpler than the duplication?
- [ ] Have you waited long enough to see the true pattern?
