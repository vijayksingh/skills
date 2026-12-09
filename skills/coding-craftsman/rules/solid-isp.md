---
title: Interface Segregation Principle
impact: MEDIUM
tags: solid, architecture, interfaces, coupling, cohesion
---

## Interface Segregation Principle (ISP)

Clients should not be forced to depend on methods they don't use.

### The Principle

Many small, focused interfaces are better than one large, general-purpose interface.

**The problem with fat interfaces:** Implementers are forced to provide methods they don't need; callers depend on methods they don't use.

### Incorrect (fat interface)

```typescript
// Fat interface - forces implementers to provide everything
interface Worker {
  work(): void;
  eat(): void;
  sleep(): void;
  attendMeeting(): void;
  writeCode(): void;
  reviewCode(): void;
  deployToProduction(): void;
}

// Robot can't eat or sleep!
class Robot implements Worker {
  work() { /* ... */ }
  eat() { throw new Error('Robots cannot eat'); }  // Forced to implement!
  sleep() { throw new Error('Robots cannot sleep'); }  // Forced to implement!
  attendMeeting() { /* ... */ }
  writeCode() { /* ... */ }
  reviewCode() { /* ... */ }
  deployToProduction() { /* ... */ }
}

// Intern can't deploy to production!
class Intern implements Worker {
  work() { /* ... */ }
  eat() { /* ... */ }
  sleep() { /* ... */ }
  attendMeeting() { /* ... */ }
  writeCode() { /* ... */ }
  reviewCode() { /* ... */ }
  deployToProduction() {
    throw new Error('Interns cannot deploy');  // Forced to implement!
  }
}

// Function depends on whole interface but only uses one method
function getWorkDone(worker: Worker) {
  worker.work();  // Only uses this!
}
```

### Correct (segregated interfaces)

```typescript
// Small, focused interfaces
interface Workable {
  work(): void;
}

interface Feedable {
  eat(): void;
}

interface Sleepable {
  sleep(): void;
}

interface CanAttendMeetings {
  attendMeeting(): void;
}

interface CanWriteCode {
  writeCode(): void;
}

interface CanReviewCode {
  reviewCode(): void;
}

interface CanDeploy {
  deployToProduction(): void;
}

// Robot only implements what it can do
class Robot implements Workable, CanWriteCode, CanDeploy {
  work() { /* ... */ }
  writeCode() { /* ... */ }
  deployToProduction() { /* ... */ }
}

// Intern implements appropriate capabilities
class Intern implements Workable, Feedable, Sleepable, CanAttendMeetings, CanWriteCode {
  work() { /* ... */ }
  eat() { /* ... */ }
  sleep() { /* ... */ }
  attendMeeting() { /* ... */ }
  writeCode() { /* ... */ }
}

// Senior Developer implements more capabilities
class SeniorDeveloper implements 
  Workable, Feedable, Sleepable, CanAttendMeetings, 
  CanWriteCode, CanReviewCode, CanDeploy {
  // All methods implemented...
}

// Functions depend only on what they need
function getWorkDone(worker: Workable) {
  worker.work();
}

function feedTeam(feedables: Feedable[]) {
  feedables.forEach(f => f.eat());
}

function deployRelease(deployers: CanDeploy[]) {
  deployers.forEach(d => d.deployToProduction());
}
```

### Real-World Example: Repository Pattern

```typescript
// BAD: Fat repository interface
interface UserRepository {
  findById(id: string): Promise<User>;
  findAll(): Promise<User[]>;
  findByEmail(email: string): Promise<User | null>;
  create(data: CreateUserData): Promise<User>;
  update(id: string, data: UpdateUserData): Promise<User>;
  delete(id: string): Promise<void>;
  softDelete(id: string): Promise<void>;
  restore(id: string): Promise<void>;
  findDeleted(): Promise<User[]>;
  bulkCreate(data: CreateUserData[]): Promise<User[]>;
  bulkDelete(ids: string[]): Promise<void>;
}

// Simple read operation forced to depend on everything
function displayUser(repo: UserRepository, id: string) {
  return repo.findById(id);  // Depends on 11 other methods it doesn't use!
}

// GOOD: Segregated interfaces
interface UserReader {
  findById(id: string): Promise<User>;
  findByEmail(email: string): Promise<User | null>;
}

interface UserLister {
  findAll(): Promise<User[]>;
}

interface UserWriter {
  create(data: CreateUserData): Promise<User>;
  update(id: string, data: UpdateUserData): Promise<User>;
}

interface UserDeleter {
  delete(id: string): Promise<void>;
}

interface SoftDeletable {
  softDelete(id: string): Promise<void>;
  restore(id: string): Promise<void>;
  findDeleted(): Promise<User[]>;
}

interface BulkOperations<T> {
  bulkCreate(data: CreateUserData[]): Promise<T[]>;
  bulkDelete(ids: string[]): Promise<void>;
}

// Full repository composes interfaces
class UserRepository implements 
  UserReader, UserLister, UserWriter, UserDeleter, 
  SoftDeletable, BulkOperations<User> {
  // Implementation...
}

// Functions depend only on what they need
function displayUser(reader: UserReader, id: string) {
  return reader.findById(id);  // Minimal dependency
}

function listUsers(lister: UserLister) {
  return lister.findAll();  // Minimal dependency
}
```

### React Props Example

```typescript
// BAD: Component expects everything
interface UserCardProps {
  user: User;
  onEdit: () => void;
  onDelete: () => void;
  onShare: () => void;
  onMessage: () => void;
  permissions: Permissions;
  theme: Theme;
  analytics: Analytics;
}

// Display-only usage forced to provide handlers
<UserCard
  user={user}
  onEdit={() => {}}     // Not used!
  onDelete={() => {}}   // Not used!
  onShare={() => {}}    // Not used!
  onMessage={() => {}}  // Not used!
  permissions={perms}   // Not used!
  theme={theme}
  analytics={analytics} // Not used!
/>

// GOOD: Segregated props
interface UserDisplayProps {
  user: User;
}

interface UserActionsProps {
  onEdit: () => void;
  onDelete: () => void;
}

interface ShareableProps {
  onShare: () => void;
}

// Components take only what they need
function UserAvatar({ user }: UserDisplayProps) {
  return <img src={user.avatar} alt={user.name} />;
}

function UserCard({ user }: UserDisplayProps) {
  return (
    <div>
      <UserAvatar user={user} />
      <span>{user.name}</span>
    </div>
  );
}

function EditableUserCard({ user, onEdit, onDelete }: UserDisplayProps & UserActionsProps) {
  return (
    <div>
      <UserCard user={user} />
      <button onClick={onEdit}>Edit</button>
      <button onClick={onDelete}>Delete</button>
    </div>
  );
}
```

### Signs of ISP Violation

| Signal | Action |
|--------|--------|
| Methods that throw "not implemented" | Split interface |
| Unused dependencies in function signature | Narrow the type |
| Props passed through just to satisfy types | Create focused prop types |
| Mock objects with many no-op methods | Interface is too broad |

### Checklist

- [ ] Do all implementers use every method in the interface?
- [ ] Do callers depend only on methods they use?
- [ ] Are interfaces focused on specific capabilities?
- [ ] Can you name the interface without using "and"?
