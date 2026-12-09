# Phase Checklists

Concrete completion criteria for each workflow phase.

---

## Phase 1: Before Implementation

Ground yourself in reality. Never assume. Always verify.

### Scope Definition
- [ ] Requirements documented (in todos or ticket)
- [ ] Ambiguities identified and clarified with stakeholder
- [ ] Acceptance criteria clear
- [ ] Out of scope explicitly noted

### Landscape Examination
- [ ] `ast-grep` / `rg` search for existing patterns complete
- [ ] Similar implementations in codebase identified
- [ ] `git diff main` reviewed for related recent work
- [ ] Existing conventions noted (naming, file structure, testing)

### Design Analysis
- [ ] Actions (side effects) identified
- [ ] Calculations (pure logic) identified
- [ ] Data structures identified
- [ ] Essential complexity vs accidental complexity distinguished
- [ ] Boundaries checked (where do effects occur?)

### Approach Alignment
- [ ] Design approach documented
- [ ] Files to be touched listed
- [ ] Trade-offs communicated
- [ ] Stakeholder alignment received

**Exit Criteria:** You can explain what you're building, why, and how—without uncertainty.

---

## Phase 2: During Implementation

Execute with discipline. The codebase is your source of truth.

### Code Quality
- [ ] Following existing codebase patterns (verified via `ast-grep`)
- [ ] No new patterns introduced without alignment
- [ ] Single source of state maintained
- [ ] No scattered conditionals (same check in 3+ places)

### Design Smell Check
- [ ] No God Components (very large or multi-responsibility components)
- [ ] No inline logic in JSX (> 5 lines)
- [ ] No leaky boundaries (domain knowing about infrastructure)
- [ ] No shotgun surgery (one change touching 5+ files)

### Boundary Discipline
- [ ] Pure calculations separated from actions
- [ ] I/O at system boundaries only
- [ ] Components receive data, emit events
- [ ] Business logic in services/hooks, not components

### Act vs Pause
- [ ] Local cleanups performed and reported
- [ ] Architectural changes paused for alignment
- [ ] New patterns discussed before introduction

**Exit Criteria:** Code is clean, follows patterns, and design smells are addressed or flagged.

---

## Phase 3: Testing & Verification

Tests are your design feedback loop.

### Coverage
- [ ] `yarn jest --coverage "filename"` run on affected files
- [ ] `git diff main` used to identify impacted lines
- [ ] Only impacted lines targeted (no unrelated coverage drift)
- [ ] Branch coverage for conditional logic

### Test Quality
- [ ] Tests verify behavior, not implementation
- [ ] Edge cases covered (null, empty, boundary values)
- [ ] Error scenarios tested
- [ ] No excessive mocking (< 3 mocks per test)

### Design Feedback
- [ ] If tests are hard to write → coupling issue identified
- [ ] If many tests break → breaking change documented
- [ ] If mocking external deps → logic placement questioned

### Full Validation
- [ ] Full test suite passes (use the project test command)
- [ ] No new lint errors introduced
- [ ] Type checking passes

**Exit Criteria:** Tests pass, coverage targets met, no design red flags from testing.

---

## Phase 4: Wrap-up & Reflection

Stay grounded. Reflect. Improve.

### Final Verification
- [ ] `git diff main` reviewed for alignment with intent
- [ ] No unintended changes included
- [ ] Commit messages clear and descriptive

### Quality Reflection
- [ ] No accidental complexity introduced
- [ ] Would be proud to present in code review
- [ ] Future reader would understand the "why"

### Documentation
- [ ] Complex logic has explanatory comments
- [ ] Public APIs have JSDoc/TSDoc
- [ ] README updated if applicable

### Handoff
- [ ] PR description explains what and why
- [ ] Testing instructions provided
- [ ] Breaking changes noted
- [ ] Related tickets linked

**Exit Criteria:** Work is complete, documented, and ready for review.

---

## Quick Reference Card

### Phase 1 Summary
```
□ Scope clear?
□ Patterns found?
□ Approach aligned?
```

### Phase 2 Summary
```
□ Following patterns?
□ No new smells?
□ Boundaries clean?
```

### Phase 3 Summary
```
□ Coverage verified?
□ Tests pass?
□ Design validated?
```

### Phase 4 Summary
```
□ Diff reviewed?
□ Quality confirmed?
□ PR ready?
```
