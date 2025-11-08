# Implementation Plan: [FEATURE]

**Branch**: `[###-feature-name]` | **Date**: [DATE] | **Spec**: [link]
**Input**: Feature specification from `/specs/[###-feature-name]/spec.md`

**Note**: This template is filled in by the `/speckit.plan` command. See `.specify/templates/commands/plan.md` for the execution workflow.

## Summary

This plan outlines the technical implementation for a full-featured Invoice Management System. It covers user authentication, role-based access, subscription management, invoicing, a credit ledger, payment provider integration, and user-facing portals. The architecture will use a C# .NET backend and a React/TypeScript frontend, following the principles defined in the project constitution.

## Technical Context

**Language/Version**: C# (.NET 8), TypeScript (React 18)
**Primary Dependencies**: ASP.NET Core, Entity Framework Core, React, Bootstrap, @tabler/core, MSAL.js
**Storage**: PostgreSQL (hosted on Supabase)
**Authentication**: Microsoft Identity Framework (Azure AD B2C)
**Testing**: xUnit (backend), Jest & React Testing Library (frontend)
**Target Platform**: Modern Web Browsers
**Project Type**: Web Application
**Performance Goals**: API p95 response time <250ms, initial page load <2s.
**Constraints**: Must adhere to security best practices for handling sensitive data (PCI compliance will be a guiding principle).
**CI/CD**: GitHub Actions for automated build, test, and deployment.

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

- **[x] Principle I (Tech Stack):** The proposed solution uses only approved technologies.
- **[x] Principle II (Architecture):** The design will adhere to modular, clean code, and SOLID principles.
- **[x] Principle III (API Versioning):** All API endpoints will be versioned from the start (e.g., `/api/v1/...`).
- **[x] Principle IV (CI/CD):** The plan includes automated testing and deployment via GitHub Actions.
- **[x] Principle V (Code Review):** All work will be done in branches and require PR reviews, aligning with the constitution.
- **[x] Principle VI (Documentation):** API contracts and data models will be documented.
- **[x] Principle VII (Security):** Secure credential management and authentication are central to the design.

## Project Structure

### Documentation (this feature)

```text
specs/001-core-invoicing-features/
├── plan.md              # This file
├── spec.md              # The feature specification
├── research.md          # Output of Phase 0
├── data-model.md        # Output of Phase 1
├── quickstart.md        # Output of Phase 1
├── contracts/           # Output of Phase 1
└── tasks.md             # To be generated later by /speckit.tasks
```

### Source Code (repository root)

```text
# Web Application Structure
backend/
├── src/
│   ├── Api/                 # Controllers, DTOs, versioning, middleware
│   ├── Application/         # Business logic, services, interfaces
│   ├── Domain/              # Core entities, enums, custom exceptions
│   └── Infrastructure/      # Database (EF Core), auth, payment gateways, background jobs
└── tests/                   # Unit and integration tests for backend (using xUnit)

frontend/
├── src/
│   ├── components/          # Reusable React components
│   ├── pages/               # Top-level page components/views
│   ├── services/            # API clients, state management (e.g., Redux Toolkit)
│   ├── styles/              # Custom styles, overrides for Tabler
│   ├── auth/                # MSAL.js configuration and hooks
│   └── App.tsx
└── tests/                   # Component and service tests (using Jest & RTL)
```

**Structure Decision**: The selected structure is a standard frontend/backend monorepo. This aligns with the project type and allows for clear separation of concerns while keeping the entire application in a single repository for easier management.

## Complexity Tracking

> **Fill ONLY if Constitution Check has violations that must be justified**

| Violation | Why Needed | Simpler Alternative Rejected Because |
|-----------|------------|-------------------------------------|
| [e.g., 4th project] | [current need] | [why 3 projects insufficient] |
| [e.g., Repository pattern] | [specific problem] | [why direct DB access insufficient] |
