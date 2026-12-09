---
title: Reduce Cognitive Load
impact: HIGH
tags: craftsman, readability, maintainability, simplicity
---

## Reduce Cognitive Load

Write code for human brains. Make the happy path obvious and keep related logic together.

### The Principle

Cognitive load is how much a reader must keep in working memory to understand a task.
Reduce extraneous load created by structure and presentation, not the inherent complexity.

### Failure Case (dense logic)

```typescript
if (value > minValue && (isUser || isAdmin) && isSecure && !isLocked) {
  grantAccess();
}
```

### Correct (named conditions + early returns)

```typescript
const isValid = value > minValue;
const isAllowed = isUser || isAdmin;
const isSafe = isSecure && !isLocked;

if (!isValid) return;
if (!isAllowed) return;
if (!isSafe) return;

grantAccess();
```

### Failure Case (shallow module)

```typescript
function createUserFactoryFactory() {
  return new UserFactoryFactory();
}
```

### Correct (deep module)

```typescript
class UserService {
  create(userInput: UserInput): User {
    const user = this.validate(userInput);
    this.repo.save(user);
    return user;
  }
}
```

### Checklist

- [ ] Can a reader understand the behavior without jumping across files?
- [ ] Are conditions named so they can be read once and trusted?
- [ ] Is the happy path visible without nested indentation?
- [ ] Is the interface simpler than the implementation?
- [ ] Am I introducing a new mental model without a clear payoff?
