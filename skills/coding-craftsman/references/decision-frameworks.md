# Decision Frameworks

Structured decision trees for common design dilemmas.

## Table of Contents

- [Should I Abstract?](#should-i-abstract)
- [Refactor Now vs Ship with Debt](#refactor-now-vs-ship-with-debt)
- [Where Does This Logic Belong?](#where-does-this-logic-belong)
- [Component Split Decision](#component-split-decision)
- [Test Strategy Selection](#test-strategy-selection)

---

## Should I Abstract?

```
Is this the 3rd instance of similar code?
├─ No → Don't abstract (YAGNI)
│       Wait until you see the pattern three times.
│
└─ Yes → Do they change for the SAME reason?
    │
    ├─ No → Don't abstract (False Similarity)
    │       They look similar but serve different purposes.
    │       Example: formatUserName() vs formatProductName()
    │
    └─ Yes → Will the abstraction be SIMPLER than the duplication?
        │
        ├─ No → Don't abstract (Clarity > DRY)
        │       The abstraction would be harder to understand.
        │
        └─ Yes → Abstract to shared module ✓
                Create a single source of truth.
```

### Quick Checklist

- [ ] Is this the 3rd+ instance? (Rule of Three)
- [ ] Do all instances change for the same business reason?
- [ ] Would the abstraction be easier to understand than reading duplicates?
- [ ] Can you name the abstraction clearly? (If not, you don't understand it yet)

---

## Refactor Now vs Ship with Debt

```
How many files does this change touch?
│
├─ 1-2 files, small diff → SHIP
│   Localized change. Low risk. Ship it.
│
└─ 3+ files or large diff → Evaluate further:
    │
    ├─ Adding 3rd conditional for same logic? → REFACTOR
    │   You're creating scattered conditionals.
    │
    ├─ Component noticeably large after change? → REFACTOR
    │   You're creating a God Component.
    │
    ├─ Tests becoming hard to write? → REFACTOR
    │   Tight coupling is showing.
    │
    ├─ Breaking existing patterns? → PAUSE & ALIGN
    │   Get team buy-in first.
    │
    └─ Uncertain about future requirements? → SHIP WITH TICKET
        Create tech debt ticket. Wait for clarity.
```

### Decision Matrix

| Factor | Ship | Refactor | Pause |
|--------|------|----------|-------|
| Change size | Small | Large | - |
| Files touched | 1-2 | 3+ | - |
| Adding nth conditional | 1st-2nd | 3rd+ | - |
| Component size after | Manageable | Very large | - |
| Test difficulty | Easy | Hard | - |
| Pattern change | Following existing | New pattern | Breaking existing |
| Requirements clarity | Clear | Clear | Unclear |

---

## Where Does This Logic Belong?

```
Does this code have side effects (I/O, mutations, timing)?
│
├─ No (Pure) → Which kind of pure logic?
│   │
│   ├─ Business rules, domain concepts
│   │   → Domain/Service Layer
│   │   Example: calculateOrderTotal(), validateEmail()
│   │
│   ├─ UI state derivation
│   │   → Component or Custom Hook
│   │   Example: isFormValid, displayName
│   │
│   └─ Data transformation
│       → Utility/Helper
│       Example: formatCurrency(), groupBy()
│
└─ Yes (Impure) → What kind of side effect?
    │
    ├─ API calls, database operations
    │   → Infrastructure/Repository Layer
    │   Example: fetchUser(), saveOrder()
    │
    ├─ Orchestrating multiple operations
    │   → Application/Service Layer
    │   Example: processCheckout() calls validate, save, notify
    │
    └─ UI effects (navigation, modals, toasts)
        → Component or Custom Hook
        Example: useNavigate(), useToast()
```

### Layer Responsibilities

| Layer | Contains | Does NOT Contain |
|-------|----------|------------------|
| **Domain** | Business rules, validations, calculations | HTTP, database, React |
| **Application** | Orchestration, workflows, use cases | UI components, styling |
| **Infrastructure** | API clients, database queries, external services | Business logic |
| **Presentation** | Components, hooks, styling | Direct API calls, business rules |

---

## Component Split Decision

```
Does this component have a single reason to change?
│
├─ No → SPLIT by responsibility
│   Identify the different concerns and separate them.
│
└─ Yes → Is business logic embedded in JSX?
    │
    ├─ Yes → EXTRACT to hook or service
    │   Keep component focused on rendering.
    │
└─ No → Is the component very large or doing too much?
        │
        ├─ Yes → SPLIT into sub-components
        │   Break down the render method.
        │
        └─ No → Component is healthy ✓
```

### Split Strategies

| Problem | Solution | Example |
|---------|----------|---------|
| Multiple responsibilities | Split into focused components | `OrderPage` → `OrderHeader` + `OrderItems` + `OrderSummary` |
| Data fetching + rendering | Extract to custom hook | `useOrder()` hook + `OrderView` component |
| Complex calculations | Extract to pure function | `calculateOrderTotals(order)` in separate file |
| Shared state across children | Lift to context/provider | `OrderProvider` wrapping children |
| Repeated UI patterns | Extract to reusable component | `<PriceDisplay value={price} />` |

---

## Test Strategy Selection

```
What are you testing?
│
├─ Pure business logic (calculations, validations)
│   → Unit Test (Jest)
│   Fast, isolated, no mocking needed.
│   
├─ Component rendering
│   │
│   ├─ Simple, presentational
│   │   → Snapshot or simple render test
│   │
│   └─ Interactive, stateful
│       → React Testing Library
│       Test user interactions, not implementation.
│
├─ Hook behavior
│   → renderHook from @testing-library/react-hooks
│   Test state changes and effects.
│
├─ Integration between modules
│   → Integration Test
│   Real implementations, minimal mocking.
│
└─ Full user flows
    → E2E Test (Playwright/Cypress)
    Real browser, real API (or realistic mocks).
```

### Test Pyramid Guidance

| Test Type | Speed | Confidence | When to Use |
|-----------|-------|------------|-------------|
| **Unit** | Fast | Low-Medium | Pure functions, isolated logic |
| **Integration** | Medium | Medium-High | Module interactions, hooks with context |
| **E2E** | Slow | High | Critical user paths, happy paths |

### Testing Signals

| Signal | Meaning |
|--------|---------|
| Need to mock 5+ dependencies | Logic is in wrong place—refactor first |
| Test is 3x longer than code | Over-testing or code too complex |
| Test breaks on refactor | Testing implementation, not behavior |
| Can't test without UI | Business logic mixed with presentation |
