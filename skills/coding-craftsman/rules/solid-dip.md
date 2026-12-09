---
title: Dependency Inversion Principle
impact: HIGH
tags: solid, architecture, dependencies, abstraction, decoupling
---

## Dependency Inversion Principle (DIP)

High-level modules should not depend on low-level modules. Both should depend on abstractions.

### The Principle

1. **High-level modules** (business logic) should not import **low-level modules** (infrastructure)
2. Both should depend on **abstractions** (interfaces)
3. Abstractions should not depend on details; details should depend on abstractions

### The Problem

```
WITHOUT DIP:
┌─────────────────┐
│  OrderService   │ ──depends on──▶ MySQLDatabase
│  (high-level)   │                 (low-level)
└─────────────────┘
```

High-level is coupled to low-level. Can't change database without changing business logic.

### The Solution

```
WITH DIP:
┌─────────────────┐      ┌──────────────────┐      ┌─────────────────┐
│  OrderService   │ ───▶ │   Repository     │ ◀─── │  MySQLDatabase  │
│  (high-level)   │      │   (abstraction)  │      │  (low-level)    │
└─────────────────┘      └──────────────────┘      └─────────────────┘
```

Both depend on abstraction. Can swap database without touching business logic.

### Incorrect (direct dependency on implementation)

```typescript
// Low-level module (infrastructure)
// src/infrastructure/mysql-database.ts
import mysql from 'mysql2';

class MySQLDatabase {
  private connection = mysql.createConnection(/* ... */);
  
  async findUser(id: string) {
    const [rows] = await this.connection.query(
      'SELECT * FROM users WHERE id = ?',
      [id]
    );
    return rows[0];
  }
  
  async saveOrder(order: Order) {
    await this.connection.query(
      'INSERT INTO orders SET ?',
      order
    );
  }
}

// High-level module directly imports low-level!
// src/services/order-service.ts
import { MySQLDatabase } from '../infrastructure/mysql-database';  // Violation!

class OrderService {
  private db = new MySQLDatabase();  // Tightly coupled!
  
  async createOrder(userId: string, items: Item[]) {
    const user = await this.db.findUser(userId);  // Coupled to MySQL
    
    if (!user) throw new Error('User not found');
    
    const order = {
      userId,
      items,
      total: this.calculateTotal(items),
    };
    
    await this.db.saveOrder(order);  // Coupled to MySQL
    return order;
  }
}

// Problems:
// 1. Can't test without MySQL running
// 2. Can't switch to PostgreSQL without changing OrderService
// 3. Business logic knows about database implementation
```

### Correct (depend on abstractions)

```typescript
// Abstraction (interface) - defined by high-level module
// src/domain/ports/user-repository.ts
interface UserRepository {
  findById(id: string): Promise<User | null>;
}

// src/domain/ports/order-repository.ts
interface OrderRepository {
  save(order: Order): Promise<void>;
  findById(id: string): Promise<Order | null>;
}

// High-level module depends on abstraction
// src/domain/services/order-service.ts
class OrderService {
  constructor(
    private userRepo: UserRepository,    // Depends on abstraction
    private orderRepo: OrderRepository,  // Depends on abstraction
  ) {}
  
  async createOrder(userId: string, items: Item[]): Promise<Order> {
    const user = await this.userRepo.findById(userId);
    
    if (!user) throw new Error('User not found');
    
    const order = {
      id: generateId(),
      userId,
      items,
      total: this.calculateTotal(items),
    };
    
    await this.orderRepo.save(order);
    return order;
  }
  
  private calculateTotal(items: Item[]): number {
    return items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  }
}

// Low-level module implements abstraction
// src/infrastructure/mysql-user-repository.ts
import { UserRepository } from '../domain/ports/user-repository';

class MySQLUserRepository implements UserRepository {
  constructor(private connection: mysql.Connection) {}
  
  async findById(id: string): Promise<User | null> {
    const [rows] = await this.connection.query(
      'SELECT * FROM users WHERE id = ?',
      [id]
    );
    return rows[0] ?? null;
  }
}

// Alternative implementation - easy to swap!
// src/infrastructure/postgres-user-repository.ts
class PostgresUserRepository implements UserRepository {
  async findById(id: string): Promise<User | null> {
    // PostgreSQL-specific implementation
  }
}

// Composition root wires dependencies
// src/main.ts
const userRepo = new MySQLUserRepository(connection);
const orderRepo = new MySQLOrderRepository(connection);
const orderService = new OrderService(userRepo, orderRepo);
```

### Dependency Direction

```
WRONG (arrow points to low-level):
Domain ───────────▶ Infrastructure

RIGHT (both point to abstraction):
Domain ◀─────────── Interface ───────────▶ Infrastructure
           owns              implements
```

The **domain owns the interface**. Infrastructure implements it.

### Folder Structure Reflecting DIP

```
src/
├── domain/                  # High-level (pure business logic)
│   ├── entities/
│   │   └── order.ts
│   ├── services/
│   │   └── order-service.ts
│   └── ports/               # Abstractions OWNED by domain
│       ├── user-repository.ts
│       └── order-repository.ts
│
├── infrastructure/          # Low-level (implements ports)
│   ├── mysql/
│   │   ├── mysql-user-repository.ts
│   │   └── mysql-order-repository.ts
│   └── redis/
│       └── redis-cache.ts
│
└── main.ts                  # Composition root (wires everything)
```

### React Example

```typescript
// Abstraction (context as dependency injection)
interface AnalyticsPort {
  track(event: string, data: object): void;
}

const AnalyticsContext = createContext<AnalyticsPort | null>(null);

// High-level component depends on abstraction
function CheckoutButton() {
  const analytics = useContext(AnalyticsContext);
  
  const handleClick = () => {
    analytics?.track('checkout_started', { timestamp: Date.now() });
    // ... checkout logic
  };
  
  return <button onClick={handleClick}>Checkout</button>;
}

// Low-level implementations
const googleAnalytics: AnalyticsPort = {
  track: (event, data) => gtag('event', event, data),
};

const mockAnalytics: AnalyticsPort = {
  track: (event, data) => console.log('Track:', event, data),
};

// Composition
function App() {
  const analytics = process.env.NODE_ENV === 'test' 
    ? mockAnalytics 
    : googleAnalytics;
    
  return (
    <AnalyticsContext.Provider value={analytics}>
      <CheckoutButton />
    </AnalyticsContext.Provider>
  );
}
```

### Benefits

| Without DIP | With DIP |
|-------------|----------|
| Tests need real database | Tests use mock implementations |
| Changing DB changes business logic | Changing DB only changes infrastructure |
| Business logic imports infrastructure | Business logic is pure |
| Hard to reuse domain | Domain is portable |

### Checklist

- [ ] Does high-level module import low-level module? (Should not)
- [ ] Is the interface owned by the domain, not infrastructure? (Should be)
- [ ] Can you swap implementations without changing business logic? (Should be)
- [ ] Is composition done at application boundary? (Should be)
