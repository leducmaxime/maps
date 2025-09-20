# Agent Guidelines for Maps Project

## Build Commands
- `npm run dev` - Start development server on port 5173
- `npm run build` - Type-check and build for production
- `npm run preview` - Preview production build locally

## Test Commands
- `npm run test:e2e` - Run all Playwright e2e tests
- `npx playwright test tests/e2e/app.spec.ts` - Run single e2e test
- `npx playwright test --headed` - Run tests in headed mode (visible browser)
- `npx playwright test --debug` - Debug tests interactively

## Code Style Guidelines

### TypeScript
- Use strict mode with no unused locals/parameters
- Explicitly type function parameters and return values
- Use `google.maps` types for Google Maps API interactions

### React
- Use functional components with hooks
- Import React hooks from 'react'
- Use JSX with proper TypeScript typing
- Handle async operations in useEffect with proper error handling

### Imports
- Group imports: React/React hooks first, then external libraries, then local imports
- Use relative imports for local files (`../utils/fetchSheetData`)
- Import types explicitly when needed

### Naming Conventions
- Functions: camelCase (e.g., `fetchSheetData`)
- Components: PascalCase (e.g., `Map`, `App`)
- Variables: camelCase (e.g., `coordinates`, `containerStyle`)
- Constants: camelCase (e.g., `defaultCenter`)

### Error Handling
- Use try/catch blocks for async operations
- Log errors to console with descriptive messages
- Return default values on error (e.g., empty arrays)

### Styling
- Use Tailwind CSS classes for styling
- Define component-specific styles as objects (e.g., `containerStyle`)
- Use semantic class names and responsive design

### File Structure
- Components in `src/components/`
- Utilities in `src/utils/`
- Tests in `tests/e2e/` with `.spec.ts` extension