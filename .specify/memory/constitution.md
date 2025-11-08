<!--
Sync Impact Report:
- Version change: 0.0.0 → 1.0.0
- List of modified principles: N/A (Initial creation)
- Added sections: Core Principles, Development Practices, Quality and Security, Governance
- Removed sections: N/A
- Templates requiring updates:
  - ✅ .specify/templates/plan-template.md
  - ✅ .specify/templates/spec-template.md
  - ✅ .specify/templates/tasks-template.md
- Follow-up TODOs: None
-->
# Invoice Management System Constitution

## Core Principles

### I. Defined Technology Stack
All development must adhere to the approved technology stack to ensure consistency, maintainability, and security.
- **Frontend:** React with TypeScript.
- **Styling:** Bootstrap and the Tabler Admin Template (`@tabler/core`).
- **Prohibited Frontend Technologies:** Tailwind CSS, PostCSS, or any other CSS frameworks not explicitly approved.
- **Backend:** C# using the .NET framework.
- **Database:** PostgreSQL, hosted on Supabase.
- **Authentication:** Microsoft Identity Framework.

### II. Architectural Standards
The system must be built upon a foundation of clean, maintainable, and scalable architecture.
- **Modularity:** Features should be developed in a modular fashion to promote separation of concerns and reusability.
- **Clean Code:** Adhere to established clean code principles (e.g., meaningful names, small functions, clear comments where necessary).
- **SOLID Principles:** All new code and refactoring efforts must follow SOLID principles (Single Responsibility, Open/Closed, Liskov Substitution, Interface Segregation, Dependency Inversion).

## Development Practices

### III. API Versioning
The backend API must be versioned to ensure client stability and a clear contract.
- All API routes will be prefixed with a version number (e.g., `/api/v1/...`).
- Breaking changes (e.g., removing fields, changing data types) require a new major version.
- Non-breaking changes (e.g., adding new fields or endpoints) can be made within the current version.
- All API changes must be clearly documented.

### IV. Continuous Integration & Deployment (CI/CD)
A streamlined and automated CI/CD process is mandatory for ensuring code quality and rapid delivery.
- All code pushed to the repository must be automatically built and tested.
- Deployments to all environments (development, staging, production) must be automated.
- Automated tests must pass before any deployment can proceed.

### V. Code Review Process
All code must be peer-reviewed before being merged into the main branch to maintain high quality and share knowledge.
- Every pull request requires at least one approval from a qualified team member.
- Reviewers should focus on correctness, adherence to principles, readability, and security.
- Feedback should be constructive and actionable.

## Quality and Security

### VI. Documentation
Comprehensive documentation is essential for maintainability, onboarding, and knowledge sharing.
- **API Documentation:** All public API endpoints must be documented with details on parameters, responses, and error codes.
- **Code Documentation:** Complex algorithms, business logic, and architectural decisions should be documented within the code.

### VII. Security
Protecting user data and system integrity is a top priority.
- **Credential Management:** All secrets, API keys, and credentials must be stored securely using environment variables or a dedicated secrets management service. They must never be committed to the git repository.
- **Input Validation:** All user input and data from external systems must be validated to prevent common vulnerabilities (e.g., XSS, SQL Injection).
- **Dependencies:** Regularly scan and update third-party dependencies to patch security vulnerabilities.

## Governance
This constitution is the primary source of truth for all development standards and practices.
- **Compliance:** All development work, code reviews, and architectural decisions must comply with this constitution.
- **Amendments:** Changes to this constitution require team discussion and approval. Approved changes must be reflected in this document, and the version must be updated according to semantic versioning rules.

**Version**: 1.0.0 | **Ratified**: 2025-11-06 | **Last Amended**: 2025-11-06