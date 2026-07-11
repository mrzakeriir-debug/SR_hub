# Phase 1 Implementation Plan - Foundation & Stabilization

**Timeline**: Months 1-3
**Status**: In Progress
**Branch**: `phase-1-foundation`

## Overview
This document tracks the implementation of Phase 1, which focuses on code quality, architecture, testing infrastructure, backend improvements, database migration, and security enhancements.

---

## Task Checklist

### 1.1 Code Quality & Architecture Improvements

#### 1.1.1 Refactor Component Structure
- [ ] Create contexts directory and files
  - [ ] `src/contexts/ProjectContext.tsx` - Project state management
  - [ ] `src/contexts/AuthContext.tsx` - Authentication state
  - [ ] `src/contexts/UIContext.tsx` - UI state (notifications, modals)
  - [ ] `src/contexts/index.ts` - Export barrel file

- [ ] Create custom hooks
  - [ ] `src/hooks/useProject.ts` - Project operations
  - [ ] `src/hooks/useScreening.ts` - Screening operations
  - [ ] `src/hooks/useExtraction.ts` - Extraction operations
  - [ ] `src/hooks/useAuth.ts` - Authentication operations
  - [ ] `src/hooks/index.ts` - Export barrel file

- [ ] Refactor App.tsx
  - [ ] Remove large state blocks (move to contexts)
  - [ ] Break into smaller logical sections
  - [ ] Reduce file size from 695 to <300 lines
  - [ ] Import contexts instead of managing state directly

- [ ] Create error boundary
  - [ ] `src/components/ErrorBoundary.tsx`
  - [ ] Error logging integration
  - [ ] User-friendly error messages

- [ ] Create common components
  - [ ] `src/components/common/Button.tsx`
  - [ ] `src/components/common/Input.tsx`
  - [ ] `src/components/common/Modal.tsx`
  - [ ] `src/components/common/Card.tsx`
  - [ ] `src/components/common/Alert.tsx`
  - [ ] `src/components/common/LoadingSpinner.tsx`
  - [ ] `src/components/common/Toast.tsx`
  - [ ] `src/components/common/Skeleton.tsx`

- [ ] Update imports throughout codebase

**Estimated Hours**: 40
**Difficulty**: Medium
**Blockers**: None
**Status**: ⏳ Not Started

---

#### 1.1.2 Type Safety Improvements
- [ ] Expand `src/types/index.ts`
  - [ ] Add complete type definitions for all entities
  - [ ] Create enum types for constants
  - [ ] Add strict typing for API responses
  - [ ] Add generic types for reusable patterns

- [ ] Create Zod schemas
  - [ ] `src/lib/schemas/project.schema.ts`
  - [ ] `src/lib/schemas/paper.schema.ts`
  - [ ] `src/lib/schemas/screening.schema.ts`
  - [ ] `src/lib/schemas/extraction.schema.ts`
  - [ ] `src/lib/schemas/index.ts` - Export barrel

- [ ] Type-safe API client
  - [ ] `src/lib/api.ts` - Create typed fetch wrapper
  - [ ] `src/lib/api/projects.ts` - Project API calls
  - [ ] `src/lib/api/screening.ts` - Screening API calls
  - [ ] `src/lib/api/extraction.ts` - Extraction API calls
  - [ ] Error handling and type inference

- [ ] Update tsconfig.json
  - [ ] Set `noImplicitAny: true`
  - [ ] Set `strict: true`
  - [ ] Enable all strict mode checks

- [ ] Add JSDoc comments
  - [ ] Document all exported functions
  - [ ] Document all component props
  - [ ] Add parameter descriptions

**Dependencies to Install**:
```bash
npm install zod @hookform/resolvers
```

**Estimated Hours**: 30
**Difficulty**: Medium
**Blockers**: None
**Status**: ⏳ Not Started

---

#### 1.1.3 Testing Infrastructure
- [ ] Setup Vitest
  - [ ] `vitest.config.ts`
  - [ ] `src/setup-tests.ts`
  - [ ] Configure test coverage
  - [ ] Add test utilities

- [ ] Create test utilities
  - [ ] `src/__tests__/utils/test-utils.tsx`
  - [ ] `src/__tests__/mocks/handlers.ts`
  - [ ] `src/__tests__/mocks/server.ts`
  - [ ] Mocking setup for API calls

- [ ] Write unit tests
  - [ ] `src/hooks/__tests__/useProject.test.ts`
  - [ ] `src/hooks/__tests__/useScreening.test.ts`
  - [ ] `src/hooks/__tests__/useExtraction.test.ts`
  - [ ] Aim for 80%+ coverage on hooks

- [ ] Write component tests
  - [ ] `src/components/__tests__/ProtocolSection.test.tsx`
  - [ ] `src/components/__tests__/ScreeningSection.test.tsx`
  - [ ] `src/components/__tests__/ExtractionSection.test.tsx`
  - [ ] Test critical user flows

- [ ] Setup E2E tests
  - [ ] `tests/e2e/workflow.spec.ts` - Complete workflow test
  - [ ] `tests/e2e/project-crud.spec.ts` - Project CRUD operations
  - [ ] `tests/e2e/screening.spec.ts` - Screening workflow
  - [ ] `tests/e2e/extraction.spec.ts` - Extraction workflow

- [ ] CI Integration
  - [ ] `.github/workflows/test.yml` - Run tests on PR
  - [ ] Coverage reporting
  - [ ] Fail on coverage drop

**Dependencies to Install**:
```bash
npm install --save-dev vitest @vitest/ui @vitest/coverage-v8
npm install --save-dev @testing-library/react @testing-library/jest-dom vitest-dom
npm install --save-dev @testing-library/user-event
npm install --save-dev msw msw-storybook-addon
npm install --save-dev @playwright/test
```

**Estimated Hours**: 50
**Difficulty**: High
**Blockers**: Testing setup may require infrastructure changes
**Status**: ⏳ Not Started

---

### 1.2 Backend Improvements

#### 1.2.1 API Structure Refactoring
- [ ] Create route structure
  - [ ] `src/server/routes/health.ts`
  - [ ] `src/server/routes/projects.ts`
  - [ ] `src/server/routes/screening.ts`
  - [ ] `src/server/routes/extraction.ts`
  - [ ] `src/server/routes/search.ts`
  - [ ] `src/server/routes/reports.ts`
  - [ ] `src/server/routes/index.ts` - Register all routes

- [ ] Create service layer
  - [ ] `src/server/services/projectService.ts`
  - [ ] `src/server/services/screeningService.ts`
  - [ ] `src/server/services/extractionService.ts`
  - [ ] `src/server/services/searchService.ts`
  - [ ] `src/server/services/aiService.ts`

- [ ] Create middleware
  - [ ] `src/server/middleware/auth.ts`
  - [ ] `src/server/middleware/errorHandler.ts`
  - [ ] `src/server/middleware/validation.ts`
  - [ ] `src/server/middleware/logger.ts`
  - [ ] `src/server/middleware/index.ts`

- [ ] Create utilities
  - [ ] `src/server/utils/validators.ts`
  - [ ] `src/server/utils/helpers.ts`

- [ ] Refactor server.ts
  - [ ] Import and register routes
  - [ ] Apply middleware in correct order
  - [ ] Reduce file to ~100 lines
  - [ ] Clear, readable structure

**Estimated Hours**: 35
**Difficulty**: Medium
**Blockers**: None
**Status**: ⏳ Not Started

---

#### 1.2.2 Environment Configuration
- [ ] Create configuration files
  - [ ] `.env.example` - All required variables documented
  - [ ] `src/server/config.ts` - Configuration object
  - [ ] `src/server/env.ts` - Runtime validation with Zod

- [ ] Setup environment variables
  - [ ] API keys (Gemini, etc.)
  - [ ] Database credentials (placeholder)
  - [ ] Server settings (port, NODE_ENV)
  - [ ] Feature flags
  - [ ] Logging levels

- [ ] Multi-environment support
  - [ ] Development settings
  - [ ] Staging settings
  - [ ] Production settings
  - [ ] Test settings

- [ ] Startup validation
  - [ ] Validate all required env vars on boot
  - [ ] Clear error messages for missing config
  - [ ] Exit early if invalid config

**Estimated Hours**: 15
**Difficulty**: Low
**Blockers**: None
**Status**: ⏳ Not Started

---

#### 1.2.3 Error Handling & Logging
- [ ] Setup structured logging
  - [ ] `src/server/logger.ts` - Logger configuration
  - [ ] `pino.config.js` - Pino configuration
  - [ ] Request ID middleware for tracing
  - [ ] Structured JSON logging

- [ ] Error handling system
  - [ ] `src/server/errors.ts` - Custom error classes
  - [ ] `AppError`, `ValidationError`, `AuthError`, `NotFoundError`
  - [ ] Global error handler middleware
  - [ ] Type-safe error responses

- [ ] Error monitoring
  - [ ] Setup Sentry integration (optional for Phase 1)
  - [ ] Environment-specific error logging
  - [ ] Request/response logging

- [ ] Testing error flows
  - [ ] Test invalid request handling
  - [ ] Test 404 handling
  - [ ] Test 500 error handling
  - [ ] Test validation error messages

**Dependencies to Install**:
```bash
npm install pino pino-pretty
npm install @sentry/node (optional)
```

**Estimated Hours**: 20
**Difficulty**: Medium
**Blockers**: None
**Status**: ⏳ Not Started

---

### 1.3 Database Migration

#### 1.3.1 PostgreSQL & Prisma Setup
- [ ] Setup Prisma
  - [ ] `npm install @prisma/client`
  - [ ] `npm install -D prisma`
  - [ ] `npx prisma init`
  - [ ] `.env.local` with DATABASE_URL

- [ ] Create database schema
  - [ ] `prisma/schema.prisma` - Complete schema
  - [ ] User model
  - [ ] Project model
  - [ ] Paper model
  - [ ] Screening model
  - [ ] Extraction model
  - [ ] Report model
  - [ ] Relationships and constraints

- [ ] Generate Prisma client
  - [ ] `npx prisma generate`
  - [ ] Type-safe database client
  - [ ] Proper error handling

- [ ] Setup database abstraction
  - [ ] `src/server/utils/database.ts` - Prisma client export
  - [ ] Connection pool configuration
  - [ ] Query logging (if needed)

- [ ] Create initial migration
  - [ ] `prisma/migrations/001_initial_schema`
  - [ ] Document schema changes

**Dependencies to Install**:
```bash
npm install @prisma/client
npm install -D prisma
npm install -D @types/node
```

**Estimated Hours**: 25
**Difficulty**: Medium
**Blockers**: PostgreSQL database must be available (local or cloud)
**Status**: ⏳ Not Started

---

#### 1.3.2 Data Migration Script
- [ ] Create migration utility
  - [ ] `scripts/migrate-to-postgres.ts`
  - [ ] Read existing JSON files from `/data`
  - [ ] Validate data structure
  - [ ] Insert into PostgreSQL
  - [ ] Error handling and logging
  - [ ] Rollback capability

- [ ] Testing migration
  - [ ] Test with sample data
  - [ ] Verify all records migrated
  - [ ] Check data integrity
  - [ ] Test rollback

- [ ] Documentation
  - [ ] Migration instructions
  - [ ] Backup procedures
  - [ ] Recovery procedures

**Estimated Hours**: 20
**Difficulty**: Medium
**Blockers**: PostgreSQL schema must exist first
**Status**: ⏳ Not Started

---

#### 1.3.3 Update API Layer
- [ ] Update project routes
  - [ ] Change from file-based storage to database
  - [ ] Use Prisma for all operations
  - [ ] Handle relationships properly
  - [ ] Add error handling

- [ ] Update all service methods
  - [ ] `readProjects()` → `projectService.list()`
  - [ ] `writeProjects()` → `projectService.create/update()`
  - [ ] Similar for other entities

- [ ] Test database operations
  - [ ] CRUD operations work
  - [ ] Relationships are maintained
  - [ ] Transactions work correctly

**Estimated Hours**: 20
**Difficulty**: Medium
**Blockers**: Must complete 1.3.1 first
**Status**: ⏳ Not Started

---

### 1.4 Security Enhancements

#### 1.4.1 Authentication System
- [ ] Setup JWT authentication
  - [ ] `src/server/auth/jwt.ts` - JWT utilities
  - [ ] Token generation and validation
  - [ ] Token refresh logic
  - [ ] Token expiration handling

- [ ] Password management
  - [ ] `npm install bcryptjs`
  - [ ] Password hashing on signup
  - [ ] Password verification on login
  - [ ] Password strength validation

- [ ] Create auth routes
  - [ ] `POST /api/auth/signup` - User registration
  - [ ] `POST /api/auth/login` - User login
  - [ ] `POST /api/auth/refresh` - Token refresh
  - [ ] `POST /api/auth/logout` - User logout
  - [ ] `GET /api/auth/me` - Current user

- [ ] Auth middleware
  - [ ] `src/server/middleware/authRequired.ts`
  - [ ] Verify JWT token
  - [ ] Attach user to request
  - [ ] Return 401 if unauthorized

- [ ] Frontend auth integration
  - [ ] Create `AuthContext` for state
  - [ ] `useAuth()` hook
  - [ ] Login/signup pages
  - [ ] Protected routes
  - [ ] Store JWT securely (httpOnly cookies preferred)

**Dependencies to Install**:
```bash
npm install jsonwebtoken bcryptjs
npm install -D @types/jsonwebtoken @types/bcryptjs
```

**Estimated Hours**: 40
**Difficulty**: High
**Blockers**: None
**Status**: ⏳ Not Started

---

#### 1.4.2 Authorization & Permissions
- [ ] Create roles and permissions system
  - [ ] User roles: Admin, ProjectOwner, Reviewer, Viewer
  - [ ] Permission mappings
  - [ ] Role-based access control

- [ ] Authorization middleware
  - [ ] `src/server/middleware/requireRole.ts`
  - [ ] Check user role/permissions
  - [ ] Return 403 if unauthorized

- [ ] Project-level permissions
  - [ ] Users own projects
  - [ ] Share projects with team members
  - [ ] Grant specific permissions per user
  - [ ] Track who can do what

- [ ] Update API routes
  - [ ] Add auth checks to all routes
  - [ ] Verify user owns resource
  - [ ] Check specific permissions

- [ ] Test authorization
  - [ ] Unauthorized users cannot access
  - [ ] Authorized users can access
  - [ ] Role-based restrictions work

**Estimated Hours**: 30
**Difficulty**: Medium
**Blockers**: Must complete 1.4.1 first
**Status**: ⏳ Not Started

---

#### 1.4.3 Data Protection
- [ ] Security middleware
  - [ ] `npm install helmet cors`
  - [ ] CORS configuration (whitelist origins)
  - [ ] Helmet security headers
  - [ ] Request size limits

- [ ] Input validation
  - [ ] Sanitize all user inputs
  - [ ] Validate data types
  - [ ] Use Zod schemas
  - [ ] Reject invalid data early

- [ ] HTTPS/TLS configuration
  - [ ] Production HTTPS enforcement
  - [ ] HSTS headers
  - [ ] Certificate configuration

- [ ] Rate limiting
  - [ ] `npm install express-rate-limit`
  - [ ] Rate limit login attempts
  - [ ] Rate limit API calls
  - [ ] Prevent brute force attacks

- [ ] CSRF protection
  - [ ] Token-based CSRF protection
  - [ ] SameSite cookie setting

**Dependencies to Install**:
```bash
npm install helmet cors express-rate-limit
```

**Estimated Hours**: 25
**Difficulty**: Medium
**Blockers**: None
**Status**: ⏳ Not Started

---

## Summary of Deliverables

### Code Files to Create: ~50+
- Contexts: 4 files
- Hooks: 5 files
- Common components: 8 files
- Types & schemas: 6 files
- API utilities: 4 files
- Server routes: 7 files
- Server services: 5 files
- Server middleware: 5 files
- Auth system: 5 files
- Tests: 20+ files
- Configs: 5 files

### Dependencies to Add
```json
{
  "dependencies": [
    "zod",
    "@hookform/resolvers",
    "@prisma/client",
    "jsonwebtoken",
    "bcryptjs",
    "pino",
    "pino-pretty",
    "helmet",
    "cors",
    "express-rate-limit"
  ],
  "devDependencies": [
    "vitest",
    "@vitest/ui",
    "@vitest/coverage-v8",
    "@testing-library/react",
    "@testing-library/jest-dom",
    "@testing-library/user-event",
    "msw",
    "@playwright/test",
    "prisma",
    "@types/jsonwebtoken",
    "@types/bcryptjs"
  ]
}
```

### Breaking Changes
- App.tsx refactored (smaller components)
- API responses may change structure
- State management moved to contexts
- Authentication required for some endpoints

### Migration Path
1. Implement changes on `phase-1-foundation` branch
2. Create PR with detailed description
3. Code review and testing
4. Merge to `main`
5. Deploy to staging

---

## Success Criteria

- [ ] All tests passing (80%+ coverage)
- [ ] Zero TypeScript errors
- [ ] ESLint compliance
- [ ] No console errors in browser
- [ ] Database operations working
- [ ] Auth system functional
- [ ] Code review approved

---

## Timeline Estimate

| Task Group | Hours | Weeks |
|-----------|-------|-------|
| 1.1 Code Quality | 120 | 3 |
| 1.2 Backend | 70 | 2 |
| 1.3 Database | 65 | 2 |
| 1.4 Security | 95 | 2.5 |
| **Total** | **350** | **12** |

Assuming 30 hours/week development: **~4-5 weeks**

---

## Next Steps

1. ✅ Create branch: `phase-1-foundation`
2. ⏳ Set up initial file structure
3. ⏳ Install dependencies
4. ⏳ Begin refactoring (Task 1.1.1)
5. ⏳ Create tests (Task 1.1.3)
6. ⏳ Database setup (Task 1.3.1)
7. ⏳ Authentication (Task 1.4.1)
8. ⏳ Create PR and merge

---

**Last Updated**: 2026-07-11
**Status**: Planning Phase
**Current Assignee**: TBD
