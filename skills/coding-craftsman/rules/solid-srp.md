---
title: Single Responsibility Principle
impact: HIGH
tags: solid, architecture, cohesion, coupling, modularity
---

## Single Responsibility Principle (SRP)

A module should have one, and only one, reason to change.

### The Test

**Can you describe what this module does without using "and"?**

- "This component fetches data **and** displays it **and** handles form submission" → Violation
- "This function calculates the order total" → Good

### Incorrect (multiple responsibilities)

```typescript
// This class has 4 reasons to change:
// 1. User persistence logic changes
// 2. Email template changes
// 3. Report format changes
// 4. Password validation rules change

class UserService {
  async createUser(data: UserInput): Promise<User> {
    // Responsibility 1: Validation
    if (data.password.length < 8) {
      throw new Error('Password too short');
    }
    if (!data.password.match(/[A-Z]/)) {
      throw new Error('Password needs uppercase');
    }
    
    // Responsibility 2: Persistence
    const user = await this.db.users.create({
      ...data,
      password: await bcrypt.hash(data.password, 10),
    });
    
    // Responsibility 3: Email
    await this.sendEmail(user.email, 'Welcome!', `
      <h1>Welcome ${user.name}!</h1>
      <p>Thanks for joining...</p>
    `);
    
    return user;
  }
  
  // Responsibility 4: Reporting (unrelated to user creation)
  async generateUserReport(startDate: Date, endDate: Date): Promise<Report> {
    const users = await this.db.users.findByDateRange(startDate, endDate);
    return {
      total: users.length,
      byCountry: this.groupByCountry(users),
      // ... complex report logic
    };
  }
}
```

### Correct (single responsibility each)

```typescript
// Each class has ONE reason to change

// Changes when: Password rules change
class PasswordValidator {
  validate(password: string): ValidationResult {
    const errors: string[] = [];
    
    if (password.length < 8) {
      errors.push('Password must be at least 8 characters');
    }
    if (!password.match(/[A-Z]/)) {
      errors.push('Password must contain uppercase letter');
    }
    if (!password.match(/[0-9]/)) {
      errors.push('Password must contain a number');
    }
    
    return { isValid: errors.length === 0, errors };
  }
}

// Changes when: User data structure or persistence changes
class UserRepository {
  async create(data: CreateUserData): Promise<User> {
    return this.db.users.create(data);
  }
  
  async findById(id: string): Promise<User | null> {
    return this.db.users.findUnique({ where: { id } });
  }
  
  async findByDateRange(start: Date, end: Date): Promise<User[]> {
    return this.db.users.findMany({
      where: { createdAt: { gte: start, lte: end } },
    });
  }
}

// Changes when: Email templates change
class WelcomeEmailSender {
  async send(user: User): Promise<void> {
    await this.emailService.send({
      to: user.email,
      subject: 'Welcome!',
      template: 'welcome',
      data: { name: user.name },
    });
  }
}

// Changes when: Report requirements change
class UserReportGenerator {
  constructor(private userRepo: UserRepository) {}
  
  async generate(startDate: Date, endDate: Date): Promise<UserReport> {
    const users = await this.userRepo.findByDateRange(startDate, endDate);
    return this.buildReport(users);
  }
  
  private buildReport(users: User[]): UserReport {
    return {
      total: users.length,
      byCountry: this.groupByCountry(users),
    };
  }
}

// Orchestration: Composes single-responsibility components
class UserRegistrationService {
  constructor(
    private validator: PasswordValidator,
    private userRepo: UserRepository,
    private welcomeEmail: WelcomeEmailSender,
    private hasher: PasswordHasher,
  ) {}
  
  async register(data: UserInput): Promise<User> {
    const validation = this.validator.validate(data.password);
    if (!validation.isValid) {
      throw new ValidationError(validation.errors);
    }
    
    const hashedPassword = await this.hasher.hash(data.password);
    const user = await this.userRepo.create({ ...data, password: hashedPassword });
    await this.welcomeEmail.send(user);
    
    return user;
  }
}
```

### SRP for React Components

```typescript
// BAD: Component does too much
function UserDashboard() {
  const [user, setUser] = useState(null);
  const [orders, setOrders] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  
  useEffect(() => {
    // Data fetching responsibility
    Promise.all([fetchUser(), fetchOrders()])
      .then(([user, orders]) => {
        setUser(user);
        setOrders(orders);
      })
      .finally(() => setIsLoading(false));
  }, []);
  
  // Calculation responsibility
  const totalSpent = orders.reduce((sum, o) => sum + o.total, 0);
  const tier = totalSpent > 1000 ? 'gold' : 'standard';
  
  // Rendering responsibility (mixed with logic)
  return (/* 200 lines of JSX */);
}

// GOOD: Single responsibility each
function UserDashboard() {
  const { user, orders, isLoading } = useDashboardData(); // Data fetching
  const { totalSpent, tier } = useUserStats(orders);       // Calculations
  
  if (isLoading) return <DashboardSkeleton />;
  
  return (
    <DashboardLayout>
      <UserProfile user={user} tier={tier} />
      <OrderHistory orders={orders} />
      <SpendingSummary total={totalSpent} />
    </DashboardLayout>
  );
}

// Custom hook: Data fetching responsibility
function useDashboardData() {
  const { data: user } = useQuery('user', fetchUser);
  const { data: orders } = useQuery('orders', fetchOrders);
  return { user, orders, isLoading: !user || !orders };
}

// Custom hook: Calculation responsibility
function useUserStats(orders: Order[]) {
  return useMemo(() => {
    const totalSpent = orders?.reduce((sum, o) => sum + o.total, 0) ?? 0;
    const tier = totalSpent > 1000 ? 'gold' : 'standard';
    return { totalSpent, tier };
  }, [orders]);
}
```

### Identifying Violations

| Signal | Likely Violation |
|--------|------------------|
| Large class/file for its role | Too many responsibilities |
| Need "and" to describe it | Multiple responsibilities |
| Changes for unrelated reasons | Mixed concerns |
| Tests require mocking unrelated things | Coupling from mixed responsibilities |
| Hard to name concisely | Doing too much |

### Checklist

- [ ] Can you describe it in one sentence without "and"?
- [ ] Does it change for only one type of reason?
- [ ] Is the size reasonable for a single responsibility?
- [ ] Are all methods related to the same concept?
