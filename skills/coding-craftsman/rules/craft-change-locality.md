---
title: Change Locality
impact: HIGH
tags: craftsman, architecture, cohesion, modularity, shotgun-surgery
---

## Change Locality

Related changes should happen in one place.

### The Principle

Ask: **"If I knew this requirement from day one, where would this logic live?"**

When a single change requires modifying multiple files, either:
1. The code isn't organized around the right axis
2. Responsibilities are scattered across modules

**Goal:** One feature = one place to change

### Incorrect (changes scattered)

```typescript
// Adding a new user field "phoneNumber" requires changes in 7 files:

// 1. Type definition
// src/types/user.ts
interface User {
  id: string;
  email: string;
  phoneNumber?: string;  // Add here
}

// 2. API response mapper
// src/api/mappers/user-mapper.ts
function mapApiUser(apiUser: ApiUser): User {
  return {
    id: apiUser.id,
    email: apiUser.email,
    phoneNumber: apiUser.phone_number,  // Add here
  };
}

// 3. Form schema
// src/forms/user-form-schema.ts
const userSchema = z.object({
  email: z.string().email(),
  phoneNumber: z.string().optional(),  // Add here
});

// 4. Form component
// src/components/UserForm.tsx
<TextField name="phoneNumber" label="Phone" />  // Add here

// 5. Display component
// src/components/UserProfile.tsx
<div>{user.phoneNumber}</div>  // Add here

// 6. Test fixtures
// src/__tests__/fixtures/users.ts
const mockUser = { id: '1', email: 'a@b.com', phoneNumber: '555-1234' };  // Add here

// 7. API mock
// src/__mocks__/api/users.ts
{ id: '1', email: 'a@b.com', phone_number: '555-1234' }  // Add here

// This is "Shotgun Surgery" - one change scattered across many files
```

### Correct (changes localized)

```typescript
// Organize by feature - adding phoneNumber touches 1-2 files:

// src/features/user/user.ts - Single source of truth
import { z } from 'zod';

// Schema is source of truth for type AND validation
export const userSchema = z.object({
  id: z.string(),
  email: z.string().email(),
  phoneNumber: z.string().optional(),  // Add here ONCE
});

// Type derived from schema
export type User = z.infer<typeof userSchema>;

// API mapper lives with the type
type ApiUser = { id: string; email: string; phone_number?: string };

export function mapFromApi(apiUser: ApiUser): User {
  return userSchema.parse({
    id: apiUser.id,
    email: apiUser.email,
    phoneNumber: apiUser.phone_number,  // Add mapping here
  });
}

// Form fields defined with the schema
export const userFormFields = [
  { name: 'email', label: 'Email', type: 'email' },
  { name: 'phoneNumber', label: 'Phone', type: 'tel' },  // Add here
] as const;

// src/features/user/UserForm.tsx - Uses the centralized definitions
import { userSchema, userFormFields } from './user';

function UserForm() {
  return (
    <Form schema={userSchema}>
      {userFormFields.map(field => (
        <TextField key={field.name} {...field} />
      ))}
    </Form>
  );
}
```

### Organizing for Change Locality

| Change Type | Organize By | Example |
|-------------|-------------|---------|
| Feature additions | Feature folders | `features/checkout/` |
| Entity field changes | Entity modules | `entities/user/` |
| UI variations | Component families | `components/Button/` |
| API changes | API version modules | `api/v2/` |
| Cross-cutting concerns | Aspect modules | `concerns/logging/` |

### Feature Folder Structure

```
src/
├── features/
│   ├── user/
│   │   ├── user.ts           # Types, schema, mappers
│   │   ├── user-api.ts       # API calls
│   │   ├── user-form.tsx     # Form component
│   │   ├── user-profile.tsx  # Display component
│   │   ├── user-hooks.ts     # React hooks
│   │   └── user.test.ts      # Tests
│   │
│   └── checkout/
│       ├── checkout.ts
│       ├── checkout-api.ts
│       └── ...
│
└── shared/                   # Truly shared utilities
    ├── components/
    └── utils/
```

**Adding a feature:** Touch files in ONE feature folder
**Modifying a feature:** Touch files in ONE feature folder

### The Locality Test

For any potential change, ask:

```
If I needed to [change], how many files would I touch?
│
├─ 1-2 files → Good locality ✓
│
├─ 3-5 files → Acceptable if they're related
│
└─ 5+ files → Poor locality - reorganize
```

### Refactoring for Locality

```typescript
// BEFORE: Scattered across layers
src/
├── types/
│   └── order.ts           # Order type
├── api/
│   └── orders.ts          # Order API
├── components/
│   ├── OrderForm.tsx      # Order form
│   └── OrderList.tsx      # Order list
├── hooks/
│   └── useOrders.ts       # Order hooks
└── utils/
    └── order-utils.ts     # Order calculations

// AFTER: Co-located by feature
src/
└── features/
    └── orders/
        ├── types.ts       # Order types
        ├── api.ts         # Order API
        ├── OrderForm.tsx  # Order form
        ├── OrderList.tsx  # Order list  
        ├── hooks.ts       # Order hooks
        ├── utils.ts       # Order calculations
        └── index.ts       # Public exports
```

### When Scattering is OK

Some changes legitimately touch multiple places:

- **Database schema changes** → Migration + Types + Mappers
- **Design system updates** → Multiple components using the token
- **Security fixes** → Multiple entry points

For these, document the checklist of files that change together.

### Checklist

- [ ] Can I make this change in one file/folder?
- [ ] If not, are the files I'm touching truly related?
- [ ] Would a new team member know where to look?
- [ ] Is there a single source of truth for this concept?
- [ ] Can I reorganize to improve locality?
