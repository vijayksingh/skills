---
title: Shell Boundaries
impact: HIGH
tags: functional-core-imperative-shell, architecture, side-effects, boundaries
---

## Shell Boundaries

Side effects happen at system boundaries, not in business logic. The shell is thin and handles all I/O.

### The Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                    IMPERATIVE SHELL                         │
│  ┌─────────────┐                         ┌─────────────┐   │
│  │   Input     │                         │   Output    │   │
│  │  (HTTP,     │                         │  (DB, API,  │   │
│  │   Events)   │                         │   Email)    │   │
│  └──────┬──────┘                         └──────▲──────┘   │
│         │                                       │           │
│         ▼                                       │           │
│  ┌──────────────────────────────────────────────┴────────┐ │
│  │                  FUNCTIONAL CORE                       │ │
│  │                                                        │ │
│  │   Pure functions: validate → calculate → transform     │ │
│  │                                                        │ │
│  └────────────────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────────────┘
```

### Incorrect (effects scattered throughout)

```typescript
async function processUserRegistration(userData: UserInput) {
  // Effect scattered in validation
  const existingUser = await db.users.findByEmail(userData.email);
  if (existingUser) {
    await logService.warn('Duplicate email attempt', { email: userData.email });
    throw new Error('Email taken');
  }
  
  // Business logic mixed with effects
  const hashedPassword = await bcrypt.hash(userData.password, 10);
  const user = {
    ...userData,
    password: hashedPassword,
    createdAt: new Date(), // Impure
  };
  
  // Effect in middle of logic
  await db.users.create(user);
  
  // More business logic after effect
  const welcomeEmail = generateWelcomeEmail(user);
  await emailService.send(user.email, welcomeEmail);
  
  // Effect at end
  await analyticsService.track('user_registered', { userId: user.id });
  
  return user;
}
```

### Correct (effects at boundaries)

```typescript
// ═══════════════════════════════════════════════════════════
// FUNCTIONAL CORE - All business logic, no effects
// ═══════════════════════════════════════════════════════════

interface RegistrationInput {
  email: string;
  password: string;
  name: string;
}

interface RegistrationResult {
  user: User;
  welcomeEmail: Email;
  analyticsEvent: AnalyticsEvent;
}

// Pure validation
function validateRegistration(
  input: RegistrationInput,
  existingEmails: Set<string>
): ValidationResult {
  const errors: string[] = [];
  
  if (existingEmails.has(input.email)) {
    errors.push('Email already taken');
  }
  if (input.password.length < 8) {
    errors.push('Password must be at least 8 characters');
  }
  
  return { isValid: errors.length === 0, errors };
}

// Pure user creation (takes hashed password as input)
function createUser(
  input: RegistrationInput,
  hashedPassword: string,
  timestamp: Date,
  id: string
): User {
  return {
    id,
    email: input.email,
    name: input.name,
    password: hashedPassword,
    createdAt: timestamp,
  };
}

// Pure email generation
function generateWelcomeEmail(user: User): Email {
  return {
    to: user.email,
    subject: `Welcome, ${user.name}!`,
    body: `Thank you for joining...`,
  };
}

// Pure event creation
function createRegistrationEvent(user: User): AnalyticsEvent {
  return {
    name: 'user_registered',
    properties: { userId: user.id, email: user.email },
  };
}

// ═══════════════════════════════════════════════════════════
// IMPERATIVE SHELL - All effects at boundaries
// ═══════════════════════════════════════════════════════════

async function registerUser(input: RegistrationInput): Promise<User> {
  // ──────────────────────────────────────────────────────────
  // INPUT BOUNDARY: Gather all needed data
  // ──────────────────────────────────────────────────────────
  const existingEmails = await db.users.getAllEmails();
  const hashedPassword = await bcrypt.hash(input.password, 10);
  const timestamp = new Date();
  const userId = generateId();
  
  // ──────────────────────────────────────────────────────────
  // FUNCTIONAL CORE: All business logic
  // ──────────────────────────────────────────────────────────
  const validation = validateRegistration(input, new Set(existingEmails));
  if (!validation.isValid) {
    throw new ValidationError(validation.errors);
  }
  
  const user = createUser(input, hashedPassword, timestamp, userId);
  const welcomeEmail = generateWelcomeEmail(user);
  const analyticsEvent = createRegistrationEvent(user);
  
  // ──────────────────────────────────────────────────────────
  // OUTPUT BOUNDARY: Execute all effects
  // ──────────────────────────────────────────────────────────
  await db.users.create(user);
  await emailService.send(welcomeEmail);
  await analyticsService.track(analyticsEvent);
  
  return user;
}
```

### The Shell Pattern

```typescript
async function shellFunction(input: Input): Promise<Output> {
  // ═══════════════════════════════════════
  // BOUNDARY IN: Gather impure inputs
  // ═══════════════════════════════════════
  const externalData = await fetchExternalData();
  const currentTime = new Date();
  const randomId = generateId();
  
  // ═══════════════════════════════════════
  // CORE: Pure transformations
  // ═══════════════════════════════════════
  const validated = validate(input, externalData);
  const computed = compute(validated, currentTime);
  const result = transform(computed, randomId);
  
  // ═══════════════════════════════════════
  // BOUNDARY OUT: Execute effects
  // ═══════════════════════════════════════
  await saveToDatabase(result);
  await sendNotification(result);
  await logEvent(result);
  
  return result;
}
```

### Benefits

| Scattered Effects | Boundary Effects |
|-------------------|------------------|
| Hard to test | Easy to test core |
| Hard to reason about | Clear data flow |
| Difficult to refactor | Easy to change I/O |
| Effects can fail mid-logic | Can handle failures at boundary |

### Boundary Checklist

- [ ] Are all `await` calls at start or end of function?
- [ ] Is the middle of the function all synchronous/pure?
- [ ] Can you draw a clear line between "gather" → "compute" → "execute"?
- [ ] If I/O fails, is the pure logic unaffected?
