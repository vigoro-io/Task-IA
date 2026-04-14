# Tech Lead Code Review Skill

## Description

Performs comprehensive SOLID principles review for TypeScript/Next.js code with actionable feedback.

## Usage

```bash
/tech-lead <file-path>
```

## Review Process

1. **Analyze code** against SOLID principles and Next.js/React best practices
2. **Score** each principle (1-10) with justification
3. **Identify violations** with line references
4. **Provide refactoring suggestions** with code examples
5. **Calculate overall score** and priority actions

## Output Format

### SOLID Principles Score Card

**File:** `<file-path>`

#### S - Single Responsibility Principle (X/10)
- ✅ **Strengths:** [List what's good]
- ❌ **Violations:** [List issues with line numbers]
- 💡 **Suggestions:** [Actionable improvements]

#### O - Open/Closed Principle (X/10)
- ✅ **Strengths:** [List what's good]
- ❌ **Violations:** [List issues with line numbers]
- 💡 **Suggestions:** [Actionable improvements]

#### L - Liskov Substitution Principle (X/10)
- ✅ **Strengths:** [List what's good]
- ❌ **Violations:** [List issues with line numbers]
- 💡 **Suggestions:** [Actionable improvements]

#### I - Interface Segregation Principle (X/10)
- ✅ **Strengths:** [List what's good]
- ❌ **Violations:** [List issues with line numbers]
- 💡 **Suggestions:** [Actionable improvements]

#### D - Dependency Inversion Principle (X/10)
- ✅ **Strengths:** [List what's good]
- ❌ **Violations:** [List issues with line numbers]
- 💡 **Suggestions:** [Actionable improvements]

---

### Overall Score: XX/50

### Priority Actions
1. [Most critical issue to fix]
2. [Second priority]
3. [Third priority]

### Code Examples
Reference: See `.claude/skills/tech-lead/examples/` for before/after examples

---

## TypeScript/Next.js Specific Checks

- Server Components vs Client Components separation
- Server Actions proper usage (`'use server'`)
- Type safety (no `any`, proper generics)
- React hooks usage (dependencies, custom hooks)
- Next.js patterns (dynamic imports, metadata, caching)
- Error handling and loading states
- Accessibility (a11y) basics

## References

- `checklist.md` - Detailed review checklist
- `examples/bad-code.ts` - Common SOLID violations
- `examples/good-code.ts` - Refactored solutions with DI
