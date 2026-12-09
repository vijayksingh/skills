---
title: Minimize Actions
impact: HIGH
tags: grokking-simplicity, functional, architecture, side-effects
---

## Minimize Actions

Actions are the most dangerous type of code. Push logic into calculations, keep actions as thin shells.

### The Principle

Actions should do the minimum necessary:
1. Gather inputs from the outside world
2. Call calculations with those inputs
3. Execute side effects with the results

**Actions orchestrate. Calculations decide.**

### Incorrect (fat action)

```typescript
// This action does too much
async function syncUserData(userId: string) {
  // Fetch data (necessary action)
  const user = await fetchUser(userId);
  const orders = await fetchOrders(userId);
  const preferences = await fetchPreferences(userId);
  
  // Business logic (should be calculation)
  const totalSpent = orders.reduce((sum, o) => sum + o.total, 0);
  const tier = totalSpent > 10000 ? 'gold' : totalSpent > 1000 ? 'silver' : 'bronze';
  
  const recommendations = [];
  if (preferences.favoriteCategory) {
    const categoryProducts = orders
      .flatMap(o => o.items)
      .filter(i => i.category === preferences.favoriteCategory);
    // Complex recommendation logic...
    recommendations.push(...generateRecommendations(categoryProducts));
  }
  
  const profile = {
    ...user,
    tier,
    totalSpent,
    recommendations,
    lastSynced: new Date(), // Impure!
  };
  
  // Save (necessary action)
  await saveUserProfile(profile);
  await sendAnalytics('user_synced', { userId, tier });
  
  return profile;
}
```

### Correct (thin action, fat calculations)

```typescript
// CALCULATION: Determine user tier
function calculateUserTier(totalSpent: number): 'gold' | 'silver' | 'bronze' {
  if (totalSpent > 10000) return 'gold';
  if (totalSpent > 1000) return 'silver';
  return 'bronze';
}

// CALCULATION: Calculate total spent
function calculateTotalSpent(orders: Order[]): number {
  return orders.reduce((sum, o) => sum + o.total, 0);
}

// CALCULATION: Generate recommendations
function generateRecommendations(
  orders: Order[],
  preferences: Preferences
): Product[] {
  if (!preferences.favoriteCategory) return [];
  
  const categoryProducts = orders
    .flatMap(o => o.items)
    .filter(i => i.category === preferences.favoriteCategory);
  
  return selectTopRecommendations(categoryProducts);
}

// CALCULATION: Build profile (pure - takes timestamp as input)
function buildUserProfile(
  user: User,
  orders: Order[],
  preferences: Preferences,
  syncTimestamp: Date
): UserProfile {
  const totalSpent = calculateTotalSpent(orders);
  const tier = calculateUserTier(totalSpent);
  const recommendations = generateRecommendations(orders, preferences);
  
  return {
    ...user,
    tier,
    totalSpent,
    recommendations,
    lastSynced: syncTimestamp,
  };
}

// ACTION: Thin shell - just I/O orchestration
async function syncUserData(userId: string): Promise<UserProfile> {
  // Gather inputs (actions)
  const [user, orders, preferences] = await Promise.all([
    fetchUser(userId),
    fetchOrders(userId),
    fetchPreferences(userId),
  ]);
  
  // Calculate (pure)
  const profile = buildUserProfile(user, orders, preferences, new Date());
  
  // Execute effects (actions)
  await saveUserProfile(profile);
  await sendAnalytics('user_synced', { userId, tier: profile.tier });
  
  return profile;
}
```

### Benefits

| Before | After |
|--------|-------|
| 1 untestable action | 4 testable calculations + 1 thin action |
| Logic coupled to I/O | Logic independent of I/O |
| Hard to understand | Clear separation of concerns |
| Can't reuse logic | Calculations reusable anywhere |

### Action Minimization Checklist

- [ ] Does the action only do I/O at the start and end?
- [ ] Is all decision-making in calculations?
- [ ] Could you replace the I/O with mocks and still have useful code?
- [ ] Is the action short enough that the I/O boundaries are obvious?

### The Ideal Action Shape

```typescript
async function idealAction(input: Input): Promise<Output> {
  // 1. Gather (actions)
  const data = await fetchData(input);
  
  // 2. Calculate (pure)
  const result = pureBusinessLogic(data);
  
  // 3. Execute (actions)
  await saveResult(result);
  
  return result;
}
```
