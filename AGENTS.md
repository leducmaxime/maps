# Agent Guidelines for Maps Project

## Build/Lint/Test Commands
- `npm run dev` - Start development server (port 5173)
- `npm run build` - Type-check and build for production
- `npm run preview` - Preview production build locally
- `npm run lint` - Lint source code with ESLint
- `npm run lint:fix` - Lint and auto-fix issues
- `npm run typecheck` - Run TypeScript type checking
- `npm run test:e2e` - Run all Playwright e2e tests
- `npx playwright test tests/e2e/app.spec.ts` - Run single e2e test
- `npx playwright test --headed` - Run tests in headed mode
- `npx playwright test --debug` - Debug tests interactively

## Code Style Guidelines

### TypeScript
- Strict mode enabled: no unused vars, exact optional properties, no implicit returns
- Explicitly type function parameters and return values
- Use `google.maps` types for Google Maps API interactions
- Avoid `any` type; use proper type assertions
- Prefer `nullish coalescing` (??) and optional chaining (?.)

### React
- Functional components with hooks only
- Import hooks from 'react': `import { useState, useEffect } from 'react'`
- Handle async operations in useEffect with proper cleanup
- Use useMemo/useCallback for expensive computations
- Define styles as objects: `const style = { width: '100%' }`

### Imports & Naming
- Group: React/React hooks → external libs → local imports
- Relative imports for local files: `../utils/fetchSheetData`
- Functions: camelCase (`fetchSheetData`)
- Components: PascalCase (`Map`, `App`)
- Variables: camelCase (`sheetData`, `mapContainerStyle`)
- Constants: UPPER_SNAKE_CASE (`DEFAULT_CENTER`)

### Error Handling & File Structure
- Try/catch for async ops; return defaults on error
- Components in `src/components/`, utils in `src/utils/`
- Tests in `tests/e2e/` with `.spec.ts` extension
- Use Tailwind CSS classes and semantic styling