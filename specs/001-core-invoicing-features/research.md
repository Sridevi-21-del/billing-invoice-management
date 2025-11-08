# Research Plan: Core Invoicing and Subscription Management

This document outlines the research tasks required to clarify technical decisions and establish best practices for the project.

## Research Topics

### 1. React + MSAL.js Integration

- **Decision**: Determine the optimal way to integrate the Microsoft Authentication Library (MSAL.js) with a React (TypeScript) single-page application (SPA).
- **Rationale**: To ensure a secure and seamless authentication experience where the frontend can acquire and use OAuth2 tokens to communicate with the backend API.
- **Alternatives Considered**: Implicit flow vs. Authorization Code Flow with PKCE (PKCE is the standard). Using a different library.
- **Task**: Research and document the setup process for MSAL.js in a React app, including configuration for Azure AD B2C, token acquisition, silent token refresh, and protecting routes.

### 2. .NET Backend to Supabase (PostgreSQL) Connection

- **Decision**: Establish the most secure and performant way to connect the ASP.NET Core backend to the Supabase-hosted PostgreSQL database.
- **Rationale**: The connection must be reliable, secure (using SSL and proper credential management), and efficient (using connection pooling).
- **Alternatives Considered**: Using a different data access layer than Entity Framework Core. Direct connection vs. using Supabase SDKs (EF Core is preferred for .NET idiomatic data access).
- **Task**: Research best practices for using `Npgsql.EntityFrameworkCore.PostgreSQL` with Supabase, including connection string configuration, handling of secrets, and performance tuning.

### 3. Payment Gateway Abstraction Design

- **Decision**: Design a provider-agnostic payment service in the .NET backend.
- **Rationale**: To create a flexible system that can support multiple payment providers (Stripe, Razorpay, etc.) and can be switched with minimal configuration changes.
- **Alternatives Considered**: A tightly coupled implementation for a single provider.
- **Task**: Research and document a strategy pattern or similar design pattern to abstract payment operations like `charge`, `refund`, and `subscribe`. Define a common interface for all payment providers.

### 4. .NET Background Job Framework

- **Decision**: Select a framework for managing background jobs (e.g., generating invoices, sending email notifications, subscription renewals).
- **Rationale**: A reliable background job runner is critical for handling asynchronous and recurring tasks without blocking the main application thread.
- **Alternatives Considered**: Hangfire, Quartz.NET, or a custom solution.
- **Task**: Compare Hangfire and Quartz.NET on features, ease of use, and compatibility with .NET 8 and PostgreSQL. Recommend one and outline the basic setup.

### 5. CI/CD Pipeline with GitHub Actions

- **Decision**: Define a CI/CD workflow using GitHub Actions.
- **Rationale**: To automate the build, test, and deployment process for both the .NET backend and the React frontend, ensuring code quality and rapid delivery.
- **Alternatives Considered**: Other CI/CD platforms like Azure DevOps or Jenkins.
- **Task**: Document a sample GitHub Actions workflow (`.github/workflows/ci.yml`) that includes steps for: building the .NET project, running xUnit tests, building the React app, running Jest tests, and deploying to a target environment (e.g., Azure App Service).

### 6. API Security and PCI Compliance Strategy

- **Decision**: Outline the security best practices for the ASP.NET Core API.
- **Rationale**: To protect sensitive user and payment data, the API must be secured against common vulnerabilities.
- **Alternatives Considered**: Basic security vs. a more robust, layered approach.
- **Task**: Research and document key security measures: validating JWTs from Azure AD B2C, managing secrets with Azure Key Vault, implementing CORS policies, input validation to prevent XSS/SQLi, and initial steps required to guide the architecture towards PCI DSS compliance (e.g., not storing raw credit card numbers).
