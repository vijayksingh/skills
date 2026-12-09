---
title: Optimize for Deletion
impact: MEDIUM
tags: craftsman, architecture, modularity, maintenance, technical-debt
---

## Optimize for Deletion

Code should be easy to delete, not easy to extend.

### The Principle

The true measure of modular code is not how easy it is to add to, but how easy it is to remove.

**Question:** Can I delete this feature by removing files, or must I excavate conditionals?

### The Deletion Test

```
To remove feature X, I need to:
│
├─ Delete a folder/file → GOOD
│   Clean boundaries, easy removal
│
├─ Remove an import + delete a file → GOOD
│   Clear dependency, minimal impact
│
├─ Search for feature flags across codebase → BAD
│   Feature is scattered
│
├─ Remove conditionals from multiple files → BAD
│   Feature is entangled
│
└─ "We can't remove it, too much depends on it" → VERY BAD
    Feature has become load-bearing
```

### Incorrect (hard to delete)

```typescript
// Feature is woven throughout the codebase

// src/components/Header.tsx
function Header({ user }) {
  return (
    <header>
      <Logo />
      <Nav />
      {user.hasPremium && <PremiumBadge />}  // Premium entangled
      <UserMenu user={user} />
    </header>
  );
}

// src/components/Pricing.tsx
function PricingCard({ plan, user }) {
  const price = user.hasPremium 
    ? plan.premiumPrice   // Premium entangled
    : plan.regularPrice;
  // ...
}

// src/hooks/useFeatures.ts
function useFeatures(user: User) {
  return {
    canExport: user.hasPremium,        // Premium entangled
    canBulkEdit: user.hasPremium,      // Premium entangled
    maxItems: user.hasPremium ? 1000 : 100,  // Premium entangled
  };
}

// src/api/analytics.ts
function trackEvent(event: string, user: User) {
  send({
    event,
    isPremium: user.hasPremium,  // Premium entangled
    // ...
  });
}

// To remove "Premium" feature:
// - Search entire codebase for "premium", "Premium", "hasPremium"
// - Manually review each occurrence
// - Hope you didn't miss any
// - Tests probably break everywhere
```

### Correct (easy to delete)

```typescript
// Premium feature is isolated in a module

// src/features/premium/index.ts - PUBLIC API
export { PremiumProvider, usePremium } from './context';
export { PremiumBadge } from './components';
export { getPremiumFeatures } from './features';

// src/features/premium/context.tsx
const PremiumContext = createContext<PremiumState | null>(null);

export function PremiumProvider({ children, user }) {
  const isPremium = user?.subscription === 'premium';
  const features = getPremiumFeatures(isPremium);
  
  return (
    <PremiumContext.Provider value={{ isPremium, features }}>
      {children}
    </PremiumContext.Provider>
  );
}

export function usePremium() {
  return useContext(PremiumContext) ?? { isPremium: false, features: defaultFeatures };
}

// src/features/premium/features.ts
export function getPremiumFeatures(isPremium: boolean): FeatureSet {
  return {
    canExport: isPremium,
    canBulkEdit: isPremium,
    maxItems: isPremium ? 1000 : 100,
  };
}

// src/features/premium/components.tsx
export function PremiumBadge() {
  const { isPremium } = usePremium();
  if (!isPremium) return null;
  return <Badge>Premium</Badge>;
}

// Usage in other components - minimal coupling
// src/components/Header.tsx
import { PremiumBadge } from '@/features/premium';

function Header() {
  return (
    <header>
      <Logo />
      <Nav />
      <PremiumBadge />  {/* Just renders nothing if not premium */}
      <UserMenu />
    </header>
  );
}

// To delete Premium feature:
// 1. Delete src/features/premium/ folder
// 2. Remove imports (compiler tells you where)
// 3. Done. ~5 minutes.
```

### Architecture for Deletion

```
src/
├── features/              # Deletable feature modules
│   ├── premium/          # Delete this folder to remove premium
│   │   ├── index.ts      # Public API
│   │   ├── context.tsx
│   │   ├── components.tsx
│   │   └── features.ts
│   │
│   ├── analytics/        # Delete this folder to remove analytics
│   │   └── ...
│   │
│   └── social-share/     # Delete this folder to remove sharing
│       └── ...
│
├── core/                  # Stable core (rarely deleted)
│   ├── auth/
│   └── data/
│
└── shared/               # Truly shared (deletion affects many)
    ├── components/
    └── utils/
```

### Deletion-Friendly Patterns

| Pattern | Why It Helps |
|---------|--------------|
| Feature folders | Delete folder = delete feature |
| Context providers | Wrap once, use anywhere, remove wrapper |
| Null-safe hooks | Return defaults when feature missing |
| Render-nothing components | Can stay in JSX even when feature removed |
| Feature flags as imports | Remove import = remove feature |

### Making Existing Code Deletable

```typescript
// BEFORE: Inline conditional
function Dashboard() {
  return (
    <div>
      <Stats />
      {showExperimentalWidget && <ExperimentalWidget />}
    </div>
  );
}

// AFTER: Encapsulated feature
function Dashboard() {
  return (
    <div>
      <Stats />
      <ExperimentalFeature />  {/* Renders nothing if disabled */}
    </div>
  );
}

// In features/experimental/index.tsx
export function ExperimentalFeature() {
  const { isEnabled } = useFeatureFlag('experimental');
  if (!isEnabled) return null;
  return <ExperimentalWidget />;
}

// To delete: remove ExperimentalFeature import + delete folder
```

### The "Load-Bearing" Warning

Signs a feature has become load-bearing (hard to delete):

| Signal | Meaning |
|--------|---------|
| "Everything depends on it" | Core abstraction, not a feature |
| "Tests would all break" | Too much coupling |
| "We'd have to rewrite X, Y, Z" | Missing boundaries |
| "It's been there forever" | Technical debt |
| "No one knows what it does" | Undocumented coupling |

### Checklist

- [ ] Can I delete this feature quickly (e.g., by removing a folder)?
- [ ] Is the feature in its own folder/module?
- [ ] Do other modules reference it only through a clean API?
- [ ] Does removing the import surface all usages?
- [ ] Can components that use it gracefully handle its absence?
