---
title: Liskov Substitution Principle
impact: MEDIUM
tags: solid, architecture, inheritance, polymorphism, contracts
---

## Liskov Substitution Principle (LSP)

Subtypes must be substitutable for their base types without altering program correctness.

### The Principle

If `S` is a subtype of `T`, then objects of type `T` can be replaced with objects of type `S` without breaking the program.

**In practice:** A subclass should honor the contract of its parent class.

### Incorrect (LSP violation)

```typescript
// Base class establishes a contract
class Rectangle {
  constructor(protected width: number, protected height: number) {}
  
  setWidth(width: number): void {
    this.width = width;
  }
  
  setHeight(height: number): void {
    this.height = height;
  }
  
  getArea(): number {
    return this.width * this.height;
  }
}

// Square violates the contract!
class Square extends Rectangle {
  constructor(size: number) {
    super(size, size);
  }
  
  // Violates contract: setting width also changes height
  setWidth(width: number): void {
    this.width = width;
    this.height = width; // Surprise! Height changed too
  }
  
  // Violates contract: setting height also changes width
  setHeight(height: number): void {
    this.width = height; // Surprise! Width changed too
    this.height = height;
  }
}

// This function breaks with Square!
function resizeRectangle(rect: Rectangle): void {
  rect.setWidth(10);
  rect.setHeight(5);
  
  // Expect: 10 * 5 = 50
  // With Square: 5 * 5 = 25 (broken!)
  console.log(rect.getArea());
}

const rect = new Rectangle(1, 1);
resizeRectangle(rect); // 50 ✓

const square = new Square(1);
resizeRectangle(square); // 25 ✗ LSP violated!
```

### Correct (LSP respected)

```typescript
// Define the shared behavior as an interface
interface Shape {
  getArea(): number;
}

// Rectangle is independent, not a base class
class Rectangle implements Shape {
  constructor(private width: number, private height: number) {}
  
  setWidth(width: number): void {
    this.width = width;
  }
  
  setHeight(height: number): void {
    this.height = height;
  }
  
  getArea(): number {
    return this.width * this.height;
  }
}

// Square is independent with its own contract
class Square implements Shape {
  constructor(private size: number) {}
  
  setSize(size: number): void {
    this.size = size;
  }
  
  getArea(): number {
    return this.size * this.size;
  }
}

// Functions work with the appropriate type
function scaleShape(shape: Shape, factor: number): number {
  // Works correctly with any Shape
  return shape.getArea() * factor;
}
```

### Real-World Example: Read-Only Collections

```typescript
// BAD: Mutable array pretending to be read-only
class ReadOnlyArray<T> {
  constructor(protected items: T[]) {}
  
  get(index: number): T {
    return this.items[index];
  }
  
  get length(): number {
    return this.items.length;
  }
}

class MutableArray<T> extends ReadOnlyArray<T> {
  // This violates LSP - parent promised read-only!
  push(item: T): void {
    this.items.push(item);
  }
}

// GOOD: Separate interfaces, composition over inheritance
interface Readable<T> {
  get(index: number): T;
  length: number;
}

interface Writable<T> {
  push(item: T): void;
}

class ImmutableArray<T> implements Readable<T> {
  constructor(private items: readonly T[]) {}
  
  get(index: number): T { return this.items[index]; }
  get length(): number { return this.items.length; }
}

class MutableArray<T> implements Readable<T>, Writable<T> {
  constructor(private items: T[]) {}
  
  get(index: number): T { return this.items[index]; }
  get length(): number { return this.items.length; }
  push(item: T): void { this.items.push(item); }
}
```

### LSP in React: Component Contracts

```typescript
// Base component establishes a contract
interface ButtonProps {
  onClick: () => void;
  disabled?: boolean;
  children: React.ReactNode;
}

function Button({ onClick, disabled, children }: ButtonProps) {
  return (
    <button onClick={onClick} disabled={disabled}>
      {children}
    </button>
  );
}

// BAD: IconButton violates contract by ignoring onClick when loading
function IconButton({ onClick, disabled, loading, icon }: IconButtonProps) {
  return (
    <button
      // Violates contract: onClick ignored when loading!
      onClick={loading ? undefined : onClick}
      disabled={disabled}
    >
      {loading ? <Spinner /> : icon}
    </button>
  );
}

// GOOD: IconButton honors the contract
function IconButton({ onClick, disabled, loading, icon }: IconButtonProps) {
  return (
    <button
      onClick={onClick}
      // Use disabled for the loading state - honors contract
      disabled={disabled || loading}
    >
      {loading ? <Spinner /> : icon}
    </button>
  );
}
```

### Contract Violations to Avoid

| Violation | Example | Fix |
|-----------|---------|-----|
| Strengthening preconditions | Subtype requires stricter input validation | Keep same or weaker preconditions |
| Weakening postconditions | Subtype returns null where parent never did | Honor return type guarantees |
| Throwing unexpected exceptions | Subtype throws where parent doesn't | Only throw documented exceptions |
| Changing side effects | Subtype has different side effects | Match parent's side effect contract |

### Checklist

- [ ] Can subtype replace parent without breaking callers?
- [ ] Does subtype honor all parent's method contracts?
- [ ] Are preconditions the same or weaker?
- [ ] Are postconditions the same or stronger?
- [ ] Do exceptions match the documented contract?
