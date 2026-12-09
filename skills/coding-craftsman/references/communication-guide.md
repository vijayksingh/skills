# Communication Guide

How to communicate design decisions effectively. The workflow is internal scaffolding—embody the craft, don't narrate the process.

## Table of Contents

- [Core Principles](#core-principles)
- [Communication Patterns](#communication-patterns)
- [Templates](#templates)

---

## Core Principles

### Speak in Synthesis, Not Steps

**Don't narrate your workflow:**
```
❌ "PHASE 1: I have examined the landscape using ast-grep and git diff and found 3 instances of similar logic..."
```

**Communicate insights:**
```
✓ "I see we're already handling currency formatting in useCurrency.ts and OrderSummary.tsx. I'll follow that pattern to keep things consistent."
```

### Propose, Don't Preach

**Don't lecture:**
```
❌ "⚠️ DESIGN PAUSE: You are creating a God Component. This violates SRP and will make testing difficult."
```

**Collaborate:**
```
✓ "This component is starting to handle both data-fetching and complex view logic. To keep it focused, I'd like to pull the data-fetching into a useOrderData hook. This will make both the component and the logic easier to test. Does that work?"
```

### Act on the Obvious, Report on the Action

**Don't ask permission for local cleanup:**
```
❌ "I notice there's an inline onClick handler. Should I extract it to a named function?"
```

**Do it and report:**
```
✓ "I've implemented the change. As part of this, I also extracted the inline onClick handler to a named handlePlaceOrder function to make the component easier to read."
```

### Internal Tools, External Insights

**Don't expose the tools:**
```
❌ "I ran ast-grep and found 3 instances. Then I ran git diff main and saw..."
```

**Share the conclusions:**
```
✓ "I found three places where we calculate shipping costs the same way. This is a good candidate for extraction into a shared calculateShipping utility."
```

---

## Communication Patterns

### When Proposing a Design Change

```
"I'm planning to [action] because [reasoning].

This will touch [files/scope].

Trade-off: [cost] but [benefit].

Does this align with how you're thinking about it?"
```

**Example:**
```
"I'm planning to extract the order validation logic into a dedicated validateOrder function.

This will touch OrderForm.tsx and create a new order-validation.ts file.

Trade-off: Adds a new file, but removes 40 lines of inline validation and makes it unit-testable.

Does this align with how you're thinking about it?"
```

### When Navigating Conflicting Principles

```
"I've noticed [observation].

Option 1 ([Principle A]): [Approach]. [Benefit].
Option 2 ([Principle B]): [Approach]. [Risk/Benefit].

My instinct is [Option X] because [reasoning]. What do you think?"
```

**Example:**
```
"I've noticed this is the third time we're writing logic to calculate shipping costs.

Option 1 (DRY): I can abstract this into a calculateShipping(cart) service. This cleans up 3 files and ensures consistency.

Option 2 (Avoid Wrong Abstraction): We can leave it duplicated. The risk is these 3 use cases might evolve differently, and a shared abstraction could become a constraint.

Right now, they're identical. My instinct is to abstract it (Option 1), but I wanted to align first. What do you think?"
```

### When Pausing for Architectural Impact

```
"Before I proceed, I'd like to align on an approach.

[Observation/Context]

This would [impact description].

The benefit is [X], but it means [Y].

Should I proceed, or would you prefer [alternative]?"
```

**Example:**
```
"Before I proceed, I'd like to align on an approach.

I see an opportunity to replace these scattered if/else checks with a Strategy pattern for user tier pricing.

This would create a new pricing-strategies.ts module and change how PremiumBanner, Cart, and Checkout determine pricing rules.

The benefit is centralized pricing logic and easier addition of new tiers, but it means touching 4 files.

Should I proceed, or would you prefer I keep changes minimal for now?"
```

### When Reporting Completed Work

```
"Done. Here's what I changed:

- [Primary change]
- [Secondary change/cleanup]

[Any follow-up notes or things to watch]"
```

**Example:**
```
"Done. Here's what I changed:

- Added the new discountCode field to the order form with validation
- Extracted the discount calculation into a pure calculateDiscount function for easier testing
- Updated the OrderSummary to display the applied discount

The discount logic now lives in order-calculations.ts if you need to adjust the rules later."
```

---

## Templates

### Trade-off Proposal

```markdown
**Observation:** [What you noticed]

**Options:**
1. **[Option A name]:** [Description]. 
   - Benefit: [X]
   - Cost: [Y]

2. **[Option B name]:** [Description].
   - Benefit: [X]
   - Cost: [Y]

**Recommendation:** [Your instinct and why]

**Question:** [What you need from them]
```

### Design Change Request

```markdown
**Change:** [What you want to do]

**Why:** [The problem it solves]

**Scope:** [Files/areas affected]

**Trade-off:** [What it costs vs. what it gains]
```

### Refactor Summary

```markdown
**Before:** [Brief description of original state]

**After:** [Brief description of new state]

**Changes:**
- [Change 1]
- [Change 2]

**Testing:** [How to verify]
```

### Pattern Introduction

```markdown
**Pattern:** [Name of pattern]

**Problem it solves:** [The smell or issue]

**How it works:** [Brief explanation]

**Example in our codebase:** [Where/how it would apply]

**Alignment needed:** [What you need before proceeding]
```
