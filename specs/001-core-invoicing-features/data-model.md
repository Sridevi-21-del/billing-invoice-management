# Data Model: Invoice Management System

This document defines the core data entities for the system, based on the feature specification.

## Entity Relationship Diagram (Conceptual)

```mermaid
erDiagram
    USER ||--o{ CLIENT : manages
    OWNER ||--|{ USER : is a
    ADMIN ||--|{ USER : is a

    CLIENT ||--|{ SUBSCRIPTION : has
    SUBSCRIPTION ||--|| PLAN : uses

    SUBSCRIPTION ||--o{ INVOICE : generates
    INVOICE ||--o{ LINE_ITEM : contains
    INVOICE ||--o{ TRANSACTION : is paid by

    CLIENT ||--o{ TRANSACTION : has
```

## Entities

### 1. User
Represents any individual who can log in to the system.

- **TableName**: `Users`
- **Fields**:
    - `Id` (GUID, Primary Key): Unique identifier from Microsoft Identity.
    - `FullName` (string, required): User's full name.
    - `Email` (string, required, unique): User's email address.
    - `Role` (enum, required): The user's role in the system (`Admin`, `Owner`, `Client`).
    - `CreatedAt` (datetime, required): Timestamp of creation.

### 2. Client
Represents a customer business entity managed by an Owner.

- **TableName**: `Clients`
- **Fields**:
    - `Id` (GUID, Primary Key): Unique identifier.
    - `Name` (string, required): The name of the client company.
    - `ContactEmail` (string, required): Primary contact email for the client.
    - `OwnerId` (GUID, Foreign Key -> Users.Id): The user (Owner) who manages this client.
    - `CreatedAt` (datetime, required): Timestamp of creation.

### 3. SubscriptionPlan
A template for subscriptions that clients can be subscribed to.

- **TableName**: `SubscriptionPlans`
- **Fields**:
    - `Id` (GUID, Primary Key): Unique identifier.
    - `Name` (string, required): Name of the plan (e.g., "Basic", "Pro").
    - `Description` (string, optional): A short description of the plan.
    - `Price` (decimal, required): The cost of the plan per billing cycle.
    - `BillingCycle` (enum, required): The frequency of billing (`Monthly`, `Yearly`).
    - `IsActive` (boolean, required): Whether the plan is available for new subscriptions.
    - `CreatedAt` (datetime, required): Timestamp of creation.

### 4. Subscription
An instance of a client being subscribed to a specific plan.

- **TableName**: `Subscriptions`
- **Fields**:
    - `Id` (GUID, Primary Key): Unique identifier.
    - `ClientId` (GUID, Foreign Key -> Clients.Id): The client on this subscription.
    - `PlanId` (GUID, Foreign Key -> SubscriptionPlans.Id): The plan they are subscribed to.
    - `Status` (enum, required): Current status (`Active`, `Canceled`, `PastDue`).
    - `StartDate` (datetime, required): The date the subscription started.
    - `EndDate` (datetime, optional): The date the subscription is set to end or was canceled.
    - `NextBillingDate` (datetime, required): The date of the next scheduled renewal payment.

### 5. Invoice
A bill generated for a subscription period.

- **TableName**: `Invoices`
- **Fields**:
    - `Id` (GUID, Primary Key): Unique identifier.
    - `InvoiceNumber` (string, required, unique): A human-readable, sequential invoice number.
    - `ClientId` (GUID, Foreign Key -> Clients.Id): The client being invoiced.
    - `SubscriptionId` (GUID, Foreign Key -> Subscriptions.Id): The subscription this invoice is for.
    - `IssueDate` (datetime, required): The date the invoice was generated.
    - `DueDate` (datetime, required): The date payment is due.
    - `Status` (enum, required): Current status (`Draft`, `Sent`, `Paid`, `Void`).
    - `SubTotal` (decimal, required): The total amount before taxes.
    - `TaxAmount` (decimal, required): The amount of tax charged.
    - `TotalAmount` (decimal, required): The final amount due (`SubTotal` + `TaxAmount`).

### 6. LineItem
A single item on an invoice.

- **TableName**: `LineItems`
- **Fields**:
    - `Id` (GUID, Primary Key): Unique identifier.
    - `InvoiceId` (GUID, Foreign Key -> Invoices.Id): The invoice this item belongs to.
    - `Description` (string, required): Description of the item (e.g., "Pro Plan (Monthly)").
    - `Quantity` (integer, required): The number of units.
    - `UnitPrice` (decimal, required): The price per unit.
    - `Total` (decimal, required): The total for this line (`Quantity` * `UnitPrice`).

### 7. Transaction
An entry in the credit ledger representing a financial operation.

- **TableName**: `Transactions`
- **Fields**:
    - `Id` (GUID, Primary Key): Unique identifier.
    - `ClientId` (GUID, Foreign Key -> Clients.Id): The client this transaction is for.
    - `InvoiceId` (GUID, Foreign Key -> Invoices.Id, optional): The invoice this transaction is related to.
    - `Timestamp` (datetime, required): When the transaction occurred.
    - `Amount` (decimal, required): The value of the transaction. Can be positive (credit) or negative (debit).
    - `Type` (enum, required): The type of transaction (`Payment`, `Refund`, `Credit`, `Chargeback`).
    - `Description` (string, required): A brief description of the transaction.
    - `PaymentGatewayReference` (string, optional): The transaction ID from the payment provider.

### 8. PaymentProvider
Represents a configured payment gateway.

- **TableName**: `PaymentProviders` (This might be a configuration entity rather than a database table).
- **Fields**:
    - `Id` (GUID, Primary Key): Unique identifier.
    - `Name` (string, required): The name of the provider (e.g., "Stripe", "Razorpay").
    - `IsEnabled` (boolean, required): Whether this provider is currently active.
    - `Configuration` (JSONB, required): Securely stored configuration details (e.g., API keys, webhook secrets). Note: Sensitive keys should be stored in a vault.
