# Cognitive Load

Guidance for reducing the mental effort required to understand and change code.

## Table of Contents

- [Core Idea](#core-idea)
- [Intrinsic vs Extraneous](#intrinsic-vs-extraneous)
- [Working Memory Limit](#working-memory-limit)
- [Common Sources of Extraneous Load](#common-sources-of-extraneous-load)
- [Reduction Techniques](#reduction-techniques)
- [Examples](#examples)
- [Checklist](#checklist)
- [Sources](#sources)

---

## Core Idea

Developers spend far more time reading and understanding code than writing it.
Confusion is the cost of high cognitive load. Reduce confusion by making code
easy to follow in a single pass, without holding too many facts in working memory.

---

## Intrinsic vs Extraneous

- Intrinsic load comes from the domain. It cannot be removed.
- Extraneous load comes from structure, naming, indirection, and presentation.
  This is the load you can and should reduce.

---

## Working Memory Limit

Most people can hold only a few "chunks" of information at once (roughly four).
If understanding a function requires tracking more than that, comprehension slows
and errors rise. Reduce the number of simultaneous facts a reader must hold.

---

## Common Sources of Extraneous Load

- Complex conditionals with multiple clauses.
- Deep nesting or long call chains.
- Deep inheritance hierarchies (behavior spread across classes).
- Too many shallow modules with complex names but trivial behavior.
- Excessive framework magic or clever language features.
- Layered architecture that forces call hopping to find the real behavior.
- Non-obvious mappings (numeric status codes, magic strings).
- Overuse of DRY that creates coupling across unrelated areas.

---

## Reduction Techniques

- Extract intermediate conditions into named variables.
- Prefer early returns over nested branches.
- Prefer composition over inheritance.
- Build deep modules with simple, stable interfaces.
- Keep related logic together; minimize file hopping.
- Use self-descriptive values and types.
- Stick to the smallest, idiomatic subset of language features.
- Avoid new layers unless they provide a clear extension point.

---

## Examples

### Complex conditionals

```typescript
// Hard to read: too many facts at once.
if (val > someConstant && (condition2 || condition3) && condition4 && !condition5) {
  process();
}

// Easier to read: facts are named and reused.
const isValid = val > someConstant;
const isAllowed = condition2 || condition3;
const isSecure = condition4 && !condition5;

if (isValid && isAllowed && isSecure) {
  process();
}
```

### Nested conditionals vs early returns

```typescript
// Nested: readers must remember all preconditions.
if (isValid) {
  if (isSecure) {
    process();
  }
}

// Early returns: focus on the happy path.
if (!isValid) return;
if (!isSecure) return;
process();
```

### Shallow vs deep modules

```typescript
// Shallow: complex names, trivial behavior.
function createOrderProcessorFactory() {
  return new OrderProcessorFactory();
}

function buildOrderServiceFactory() {
  return new OrderServiceFactory();
}

// Deep: simple interface, real behavior inside.
class OrderService {
  place(order: OrderInput): Order {
    const normalized = this.normalize(order);
    this.validator.assertValid(normalized);
    return this.repo.save(normalized);
  }
}
```

### Self-descriptive values

```typescript
// Numeric codes require a mental mapping.
return { status: 418 };

// Self-descriptive values are readable at the call site.
return { code: "user_banned" };
```

### Layer hopping

```typescript
// Too many layers to find the real logic.
Controller -> Service -> UseCase -> Adapter -> Repository

// Prefer a small number of layers with clear responsibilities.
Controller -> Service -> Repository
```

---

## Checklist

- [ ] Can a reader understand the behavior without jumping across files?
- [ ] Are there more than 3 nested branches or conditions?
- [ ] Are conditionals named in a way that removes memorization?
- [ ] Is the interface simpler than the implementation (deep module)?
- [ ] Are values self-describing instead of encoded?

---

## Sources

- https://minds.md/zakirullin/cognitive
- https://github.com/zakirullin/cognitive-load
