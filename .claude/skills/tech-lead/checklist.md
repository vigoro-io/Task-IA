# Tech Lead Code Review Checklist

## SOLID Principles

### Single Responsibility Principle (SRP)
- [ ] Each function/class has ONE reason to change
- [ ] Components focus on UI rendering, not business logic
- [ ] Data fetching separated into custom hooks or Server Actions
- [ ] Validation logic extracted to separate functions/classes
- [ ] No mixing of concerns (e.g., analytics + UI in same component)
- [ ] Server Actions do ONE thing (create task, update task, etc.)
- [ ] Utility functions are pure and focused

### Open/Closed Principle (OCP)
- [ ] Use strategy pattern for varying behaviors
- [ ] Extend via composition, not modification
- [ ] Configuration-driven logic where appropriate
- [ ] Use TypeScript generics for reusable components
- [ ] Discriminated unions for variant handling
- [ ] Plugin/adapter patterns for third-party integrations

### Liskov Substitution Principle (LSP)
- [ ] Derived types can replace base types without errors
- [ ] Interface implementations honor contracts
- [ ] No conditional type checking (avoid `if (x instanceof Y)`)
- [ ] Consistent prop types across component variants
- [ ] Proper use of TypeScript variance

### Interface Segregation Principle (ISP)
- [ ] Interfaces/types are small and focused
- [ ] Components receive only needed props
- [ ] No massive "god" interfaces
- [ ] Split large prop types into composable smaller ones
- [ ] Use intersection types for optional extensions
- [ ] Discriminated unions for variant-specific props

### Dependency Inversion Principle (DIP)
- [ ] Depend on abstractions (interfaces), not concretions
- [ ] High-level modules don't import low-level implementations
- [ ] Use dependency injection for services
- [ ] Repository pattern for data access
- [ ] Easy to mock dependencies in tests
- [ ] Supabase/external APIs hidden behind interfaces

## TypeScript Best Practices

### Type Safety
- [ ] No `any` types (use `unknown` if truly needed)
- [ ] Proper generic constraints
- [ ] Discriminated unions for variants
- [ ] Strict null checks handled
- [ ] Type guards for narrowing
- [ ] Const assertions where appropriate (`as const`)
- [ ] Utility types used correctly (Pick, Omit, Partial, etc.)

### Code Organization
- [ ] Clear file/folder structure
- [ ] Barrel exports for public APIs
- [ ] Types/interfaces co-located or in shared types
- [ ] No circular dependencies
- [ ] Consistent naming conventions

## Next.js 15 Specific

### App Router Patterns
- [ ] Server Components by default
- [ ] `'use client'` only when needed (interactivity, hooks, browser APIs)
- [ ] Server Actions use `'use server'` directive
- [ ] Proper async/await in Server Components
- [ ] Metadata API used for SEO
- [ ] Loading/error boundaries where appropriate

### Data Fetching
- [ ] Server Actions for mutations
- [ ] Direct database queries in Server Components
- [ ] Proper cache revalidation (`revalidatePath`, `revalidateTag`)
- [ ] No client-side data fetching in Server Components
- [ ] Suspense boundaries for streaming

### Performance
- [ ] Dynamic imports for code splitting
- [ ] React.memo for expensive re-renders
- [ ] useMemo/useCallback with proper dependencies
- [ ] Image optimization with next/image
- [ ] Font optimization with next/font
- [ ] Lazy loading for below-the-fold content

## React Best Practices

### Hooks
- [ ] All hooks called unconditionally at top level
- [ ] Proper dependency arrays
- [ ] Custom hooks for reusable logic
- [ ] useEffect cleanup functions
- [ ] No excessive useState (consider useReducer)

### Components
- [ ] Prop types properly defined
- [ ] Avoid prop drilling (use composition/context)
- [ ] Key prop for lists
- [ ] Fragments over unnecessary divs
- [ ] Controlled vs uncontrolled components used appropriately

### State Management
- [ ] Local state when possible
- [ ] Lift state only when needed
- [ ] Server Actions for mutations
- [ ] Optimistic updates where appropriate

## Supabase Patterns

### Database Access
- [ ] RLS policies enforced
- [ ] Queries use proper user context
- [ ] Server client for Server Components/Actions
- [ ] Browser client for Client Components
- [ ] Proper error handling for DB operations
- [ ] Type-safe queries (generated types)

### Auth
- [ ] Session refresh in middleware
- [ ] `auth.uid()` in RLS policies, not `auth.jwt()`
- [ ] Proper redirect handling
- [ ] Protected routes via middleware

## Error Handling

- [ ] Try-catch in async operations
- [ ] User-friendly error messages
- [ ] Error boundaries for component errors
- [ ] Proper error types (not just `Error`)
- [ ] Logging for debugging (development only)
- [ ] No silent failures

## Security

- [ ] API keys in environment variables
- [ ] RLS enabled on all tables
- [ ] Input validation/sanitization
- [ ] No sensitive data in client bundles
- [ ] CSRF protection for mutations
- [ ] Proper CORS configuration

## Testing Considerations

- [ ] Code is testable (DI, pure functions)
- [ ] No tight coupling to frameworks
- [ ] Clear function signatures
- [ ] Predictable outputs
- [ ] Mockable dependencies

## Accessibility (a11y)

- [ ] Semantic HTML
- [ ] ARIA labels where needed
- [ ] Keyboard navigation
- [ ] Focus management
- [ ] Color contrast
- [ ] Alt text for images

## Code Quality

- [ ] Self-documenting code (good naming)
- [ ] Comments explain "why", not "what"
- [ ] No dead code
- [ ] No commented-out code
- [ ] Consistent formatting (prettier)
- [ ] No console.logs in production

## Performance Red Flags

- [ ] No N+1 queries
- [ ] Proper indexing on filtered columns
- [ ] Pagination for large lists
- [ ] Debouncing/throttling for frequent operations
- [ ] Memoization for expensive calculations
- [ ] Bundle size awareness

## Anti-Patterns to Avoid

- [ ] God components (>300 lines)
- [ ] Prop drilling more than 2 levels
- [ ] useEffect for derived state
- [ ] Premature optimization
- [ ] Copy-paste code duplication
- [ ] Magic numbers/strings (use constants)
- [ ] Deeply nested conditionals
- [ ] Side effects in render
