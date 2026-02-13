# WhatsApp Accountant - Redesign Product Requirements Document

**Date**: 2026-02-13
**Version**: 1.0
**Status**: Draft
**Approved Design Doc**: `docs/plans/2026-02-13-full-redesign-design.md`

---

## Table of Contents

1. [Executive Summary](#1-executive-summary)
2. [User Personas](#2-user-personas)
3. [Navigation & Information Architecture](#3-navigation--information-architecture)
4. [Dashboard (Home) View](#4-dashboard-home-view)
5. [Customers View](#5-customers-view)
6. [Customer Detail View](#6-customer-detail-view)
7. [Transactions View](#7-transactions-view)
8. [Settings View](#8-settings-view)
9. [Transaction Management (Add/Edit/Delete)](#9-transaction-management-addeditdelete)
10. [Search & Filter System](#10-search--filter-system)
11. [Analytics & Charts](#11-analytics--charts)
12. [Data Models & TypeScript Interfaces](#12-data-models--typescript-interfaces)
13. [API Contracts](#13-api-contracts)
14. [Backend API Requirements](#14-backend-api-requirements)
15. [Error States & Edge Cases](#15-error-states--edge-cases)
16. [Non-Functional Requirements](#16-non-functional-requirements)
17. [Migration & Backward Compatibility](#17-migration--backward-compatibility)
18. [Appendix: WhatsApp Command Reference](#18-appendix-whatsapp-command-reference)

---

## 1. Executive Summary

### Problem Statement

The current WhatsApp Accountant client-side app serves Egyptian phone shop owners who track customer debts and payments via WhatsApp. While functional, the existing UI suffers from:

- **Dated visual design** that lacks the polish of modern fintech apps
- **No search or filtering** on customer and transaction lists
- **No cross-customer transaction view** -- transactions are only visible per-customer
- **Standalone messaging and connection pages** that fragment the experience
- **No analytics or charts** to give shop owners a financial overview
- **No transaction management** from the dashboard (add/edit/delete)
- **Limited empty, loading, and error state handling** across views
- **Legacy code** (`useWhatsApp.ts` composable) duplicating store logic

### Solution

A full UI rebuild with a modern banking app aesthetic (Revolut/CashApp inspired), restructured around 4 bottom tabs: Home (Dashboard), Customers, Transactions, and Settings. The redesign introduces search/filter, transaction CRUD, analytics charts (ApexCharts), and consolidates connection management into Settings. All user-facing text remains Arabic RTL with Egyptian locale formatting.

### Success Metrics

- All existing features preserved (connection, QR, customer list, transaction history, messaging)
- New features: search/filter, transaction CRUD, analytics, cross-customer transaction feed
- Zero regressions in existing API integrations
- TypeScript strict mode passes on build
- Mobile-first responsive layout (360px-1024px primary range)

---

## 2. User Personas

### Primary: Ahmed -- Egyptian Phone Shop Owner

- **Age**: 28-45
- **Tech comfort**: Moderate; uses WhatsApp daily, comfortable with smartphones
- **Language**: Arabic (Egyptian dialect)
- **Device**: Android phone (360-412px width), occasionally tablet
- **Goals**:
  - Quickly see who owes money and how much
  - Track payments received from customers
  - Check overall financial health at a glance
  - Send WhatsApp reminders to customers with outstanding debts
  - Record transactions directly from the dashboard when not using WhatsApp commands
- **Pain points**:
  - Forgetting which customers have outstanding debts
  - Losing track of transaction history
  - No quick overview of total debts vs credits
  - Has to navigate multiple pages to perform simple actions

### Secondary: Ahmed's Employee

- **Age**: 18-30
- **Tech comfort**: High
- **Goals**: Same as Ahmed but read-only access; primarily checks balances
- **Device**: Android phone

### Context of Use

- The app is used in a busy phone shop environment
- Quick glances between serving customers
- Primary interaction is checking balances and recent transactions
- Transaction recording primarily happens via WhatsApp Arabic commands (e.g., `عليك 500 شاشة`)
- The dashboard provides an oversight and management layer on top of WhatsApp-based operations

---

## 3. Navigation & Information Architecture

### Current Navigation (4 tabs)

| Tab | Route | Purpose |
|-----|-------|---------|
| الاتصال (Connection) | `/connection` | QR code, connect/disconnect |
| لوحة التحكم (Dashboard) | `/dashboard` | Session info, summary, quick actions |
| رسائل (Messages) | `/messages` | Send WhatsApp message form |
| الحسابات (Accounting) | `/accounting` | Customer list + transaction detail |

### New Navigation (4 tabs)

| Tab | Icon | Arabic Label | Route | Purpose |
|-----|------|-------------|-------|---------|
| Home | `home-outline` | الرئيسية | `/dashboard` | Summary cards, charts, recent transactions |
| Customers | `people-outline` | العملاء | `/customers` | Customer list with search, filters, detail drill-down |
| Transactions | `receipt-outline` | المعاملات | `/transactions` | Full cross-customer transaction feed with filters |
| Settings | `settings-outline` | الإعدادات | `/settings` | Connection, account, app settings |

### Key Changes

1. **Messages tab removed** -- sending a WhatsApp message becomes an action inside Customer Detail
2. **Connection absorbed into Settings** -- connection management, QR display, logout all live in Settings
3. **New Transactions tab** -- cross-customer transaction feed with filters
4. **Dashboard becomes Home** -- elevated with summary cards and analytics charts
5. **Customer detail** becomes a drill-down from Customer list (IonModal or push route)

### Route Protection

- `/dashboard`, `/customers`, `/transactions` require `meta.requiresConnection: true`
- `/settings` is always accessible (contains connection management for reconnecting)
- Navigation guard behavior: if not connected, redirect to `/settings` (not `/connection` which no longer exists)
- Guard lazily fetches status on first protected route visit

---

## 4. Dashboard (Home) View

**Route**: `/dashboard`
**Protected**: Yes (requires WhatsApp connection)

### User Stories

**US-4.1**: As a shop owner, I want to see my total customer count, total debt, total credit, and net balance at a glance so I can understand my financial position immediately.

**Acceptance Criteria**:
- Display 4 summary cards in a horizontally scrollable row on mobile
- Cards show: total customers (count), total debt (red, EGP formatted), total credit (green, EGP formatted), net balance (color based on direction)
- Data computed client-side from the customers list
- Cards show skeleton loaders while data is fetching
- Amounts formatted using `Intl.NumberFormat('ar-EG')` with `جنيه` suffix

**US-4.2**: As a shop owner, I want to see a monthly trend chart of debts vs payments so I can track my business over time.

**Acceptance Criteria**:
- ApexCharts area chart with Arabic locale configuration
- X-axis: months in Arabic (يناير, فبراير, etc.)
- Two series: total debts (red), total payments/credits (green)
- RTL-compatible rendering
- Responsive sizing (fills container width)
- Shows last 6 months of data
- Gracefully handles empty data (show empty state message instead of empty chart)

**US-4.3**: As a shop owner, I want to see my most recent 5-10 transactions so I can verify recent activity.

**Acceptance Criteria**:
- List of last 5-10 transactions (newest first)
- Each item shows: customer name/phone, amount (color-coded by type), transaction type badge, relative time
- Tapping a transaction navigates to the customer detail view
- Shows empty state if no transactions exist

**US-4.4**: As a shop owner, I want a floating action button to quickly add a new transaction.

**Acceptance Criteria**:
- IonFab positioned bottom-left (RTL) with `+` icon
- Tapping opens the Transaction Form modal
- FAB is always visible on the dashboard

**US-4.5**: As a shop owner, I want to see the WhatsApp connection status in the header so I know if the system is working.

**Acceptance Criteria**:
- Small status badge (green dot = connected, red dot = disconnected) in the header area
- Tapping the badge navigates to Settings

**US-4.6**: As a shop owner, I want to pull-to-refresh the dashboard to get the latest data.

**Acceptance Criteria**:
- IonRefresher at the top of the content area
- Refreshes both customer data and health check
- Shows refresher spinner while loading

---

## 5. Customers View

**Route**: `/customers`
**Protected**: Yes

### User Stories

**US-5.1**: As a shop owner, I want to search for customers by name or phone number so I can quickly find a specific customer.

**Acceptance Criteria**:
- IonSearchbar at the top of the view
- 300ms debounce on input
- Searches across `customer.name` and `customer.phone` fields
- Converts Arabic-Indic numerals to Western before searching (`convertArabicNumerals()`)
- Shows "no results" empty state when search yields nothing
- Clear button resets search and shows all customers

**US-5.2**: As a shop owner, I want to filter customers by balance direction so I can see only those who owe me, or only those I owe.

**Acceptance Criteria**:
- IonSegment with 4 options: الكل (All) | عليهم (Debtors) | لهم (Creditors) | متساوي (Even)
- Default selection: الكل
- Filters applied client-side on loaded data
- Combined with search (search + filter applied together)
- Segment count badges show number in each category

**US-5.3**: As a shop owner, I want to see a list of all my customers with their balance information.

**Acceptance Criteria**:
- Each customer card shows:
  - Avatar circle with the customer's first letter initial (or phone digit if no name)
  - Customer name (if available) or phone number as primary label
  - Formatted phone number (Egyptian local format: `0xxx xxx xxxx`)
  - Current balance with direction indicator and color coding (red for DEBIT, green for CREDIT, gray for EVEN)
  - Last transaction date as relative time
- Cards are ordered by: debt customers first (highest amount first), then credit, then even
- IonInfiniteScroll for lists exceeding 20 items
- Pull-to-refresh support

**US-5.4**: As a shop owner, I want to tap on a customer to see their detailed information and transaction history.

**Acceptance Criteria**:
- Tapping a customer card opens the Customer Detail View (full-page push or IonModal)
- Customer detail loads transaction history automatically
- Back button returns to customer list preserving scroll position and search/filter state

---

## 6. Customer Detail View

**Route**: `/customers/:id` (or IonModal from customers list)
**Protected**: Yes

### User Stories

**US-6.1**: As a shop owner, I want to see a customer's complete profile and balance summary.

**Acceptance Criteria**:
- Header section showing:
  - Large avatar circle with initial
  - Customer name (or "عميل" if no name)
  - Formatted phone number
  - Total balance with direction and color (large, prominent display)
  - Balance breakdown: total credit, total debit amounts

**US-6.2**: As a shop owner, I want to see a customer's complete transaction history sorted newest first.

**Acceptance Criteria**:
- List of all transactions for this customer
- Each transaction shows: type (Arabic label + colored badge), amount (formatted EGP), note (if exists), relative time, reference number, balance after transaction
- Deleted transactions shown with strikethrough/opacity and "محذوف" badge
- Sorted by `createdAt` descending (newest first)
- IonInfiniteScroll if more than 20 transactions

**US-6.3**: As a shop owner, I want quick action buttons to send a WhatsApp message, add a transaction, or call the customer.

**Acceptance Criteria**:
- Action bar with 3 buttons:
  - **Send Message**: Opens a message modal (phone pre-filled, uses existing `sendMessage` API)
  - **Add Transaction**: Opens Transaction Form modal (customer pre-selected)
  - **Call**: Opens native dialer with customer phone number (`tel:` link)
- Actions are prominent and easily tappable on mobile

**US-6.4**: As a shop owner, I want to see a small balance trend chart for this specific customer.

**Acceptance Criteria**:
- Small sparkline chart showing balance over time
- Derived from transaction `balanceAfter` values
- Optional feature -- show only if customer has 3+ transactions
- ApexCharts sparkline type

**US-6.5**: As a shop owner, I want to long-press or tap a transaction to see action options.

**Acceptance Criteria**:
- IonActionSheet on tap/long-press with options:
  - "عرض التفاصيل" (View details)
  - "تعديل" (Edit) -- opens Transaction Form pre-filled
  - "حذف" (Delete) -- shows confirmation alert
  - "إلغاء" (Cancel)
- Disabled for already-deleted transactions

---

## 7. Transactions View

**Route**: `/transactions`
**Protected**: Yes

### User Stories

**US-7.1**: As a shop owner, I want to see all transactions across all customers in a single feed.

**Acceptance Criteria**:
- Full transaction feed across all customers
- Each transaction card shows: customer name/phone, amount (color-coded), type badge (IonBadge), date, reference number
- Sorted by `createdAt` descending
- IonInfiniteScroll for pagination
- Pull-to-refresh support

**US-7.2**: As a shop owner, I want to filter transactions by type.

**Acceptance Criteria**:
- IonChip filter bar at the top
- Chips for each type: عليه (DEBIT) | له (CREDIT) | تم دفع (PAYMENT_IN) | تم تحويل (PAYMENT_OUT)
- Multiple chips can be selected simultaneously
- Active chips are visually highlighted with dismiss (X) button
- Filtering is client-side on loaded data

**US-7.3**: As a shop owner, I want to filter transactions by date range.

**Acceptance Criteria**:
- Date range picker (IonDatetime or simple preset chips: اليوم, هذا الأسبوع, هذا الشهر, الكل)
- Preset date ranges are sufficient for MVP; full date picker is optional
- Combined with type filter

**US-7.4**: As a shop owner, I want a floating action button to quickly add a new transaction.

**Acceptance Criteria**:
- IonFab positioned bottom-left (RTL)
- Opens Transaction Form modal with customer selector

**US-7.5**: As a shop owner, I want to tap a transaction to see actions.

**Acceptance Criteria**:
- IonActionSheet on tap with: Edit, Delete, View Customer
- "View Customer" navigates to Customer Detail view

---

## 8. Settings View

**Route**: `/settings`
**Protected**: No (must be accessible when disconnected for connection management)

### User Stories

**US-8.1**: As a shop owner, I want to see and manage my WhatsApp connection status.

**Acceptance Criteria**:
- **Connected state**: Green status indicator, account name (pushname), phone number, session info (source, size)
- **Disconnected state**: Red status indicator, QR code display area, "اتصل" (Connect) button
- **Connecting state**: Spinner with attempt counter (e.g., "محاولة 3 من 5")
- **QR Ready state**: QR code image displayed with scanning instructions
- Connection card is the first/most prominent element in Settings

**US-8.2**: As a shop owner, I want to disconnect/logout from WhatsApp.

**Acceptance Criteria**:
- "تسجيل الخروج" (Logout) button with IonAlert confirmation
- Confirmation message: "هل أنت متأكد من تسجيل الخروج من واتساب؟"
- On success: clears session, shows disconnected state
- On error: shows error toast with Arabic message

**US-8.3**: As a shop owner, I want to clear my session for troubleshooting.

**Acceptance Criteria**:
- "مسح الجلسة" (Clear Session) button in a troubleshooting section
- IonAlert confirmation with warning message
- Calls `POST /clear-session` endpoint
- On success: resets to disconnected state

**US-8.4**: As a shop owner, I want to see app version and debug information.

**Acceptance Criteria**:
- App Info section at the bottom of Settings
- IonAccordion (collapsible) containing:
  - App version
  - Debug information (environment, WhatsApp state, session info, recent logs)
  - Refresh debug data button
- Debug data formatted as JSON (LTR direction for readability)

**US-8.5**: As a shop owner, I want to see server health status.

**Acceptance Criteria**:
- Health status indicator showing server status (ok/error)
- Server uptime display (formatted in Arabic time units)
- Refresh button to re-check health

**US-8.6**: As a shop owner, I want to see WhatsApp command reference.

**Acceptance Criteria**:
- Collapsible section showing all supported WhatsApp commands
- Each command with Arabic description and example
- Commands: عليك, ليك, تم دفع, تم استلام, تم تحويل, كشف حساب, تاريخ, تعديل

---

## 9. Transaction Management (Add/Edit/Delete)

### User Stories

**US-9.1**: As a shop owner, I want to add a new transaction from the app.

**Acceptance Criteria**:
- IonModal form with fields:
  - **Customer selector**: IonSelect with searchable dropdown, showing customer name/phone, pre-populated if opened from Customer Detail
  - **Amount**: Numeric input with `inputmode="decimal"`, supports Arabic-Indic numeral input (converted via `convertArabicNumerals`)
  - **Type**: IonSegment with 4 options: عليه (DEBIT) | له (CREDIT) | تم دفع (PAYMENT_IN) | تم تحويل (PAYMENT_OUT)
  - **Notes**: Optional IonTextarea for transaction description
- Submit button: "إضافة معاملة"
- On success: dismiss modal, refresh customer data, show success toast
- On error: show error message in modal
- Validation: customer required, amount > 0, type required

**US-9.2**: As a shop owner, I want to edit an existing transaction.

**Acceptance Criteria**:
- Same modal as Add, pre-filled with existing transaction data
- Customer selector disabled (cannot change customer)
- Submit button: "تعديل معاملة"
- On success: dismiss modal, refresh data, show success toast

**US-9.3**: As a shop owner, I want to delete a transaction.

**Acceptance Criteria**:
- IonAlert confirmation: "هل أنت متأكد من حذف هذه المعاملة؟"
- Delete button in alert styled as destructive (red)
- On success: refresh data, show success toast
- On error: show error toast
- Soft delete (sets `deletedAt` timestamp)

---

## 10. Search & Filter System

### User Stories

**US-10.1**: As a shop owner, I want real-time search results as I type.

**Acceptance Criteria**:
- IonSearchbar with `debounce="300"` attribute
- Placeholder text: "البحث عن عميل..."
- Client-side filtering on name and phone fields
- Case-insensitive matching
- Arabic-Indic numeral conversion for phone search
- Results update live as user types

**US-10.2**: As a shop owner, I want to see active filter indicators.

**Acceptance Criteria**:
- Active filters shown as IonChip elements below the search bar
- Each chip shows filter label and dismiss (X) button
- Tapping X removes that filter
- "مسح الكل" (Clear All) option when multiple filters active

---

## 11. Analytics & Charts

### Technical Requirements

- **Library**: `vue3-apexcharts` (ApexCharts for Vue 3)
- **Arabic locale**: Configure ApexCharts with Arabic month names, RTL text direction
- **Responsive**: Charts resize with container width
- **Theme**: Match design tokens (wa-danger for debts, wa-success for credits)

### Chart Specifications

**Monthly Trend Chart (Dashboard)**:
- Type: Area chart
- Series: 2 (debts, credits/payments)
- X-axis: Last 6 months in Arabic
- Y-axis: Amount in EGP
- Colors: `#E53935` (debt), `#43A047` (credit)
- Tooltip: Arabic formatted amounts
- Data source: Computed client-side by grouping transactions by month

**Top Debtors Chart (Dashboard, optional)**:
- Type: Horizontal bar chart
- Shows top 5 customers by debt amount
- Bars colored in danger red
- Customer name/phone as labels

**Customer Balance Sparkline (Customer Detail)**:
- Type: Sparkline (line)
- Data: `balanceAfter` values from transaction history
- Minimal UI (no axes, no labels)
- Color matches balance direction

---

## 12. Data Models & TypeScript Interfaces

### Existing Types (Keep)

```typescript
// Connection types
type ConnectionStatus = 'disconnected' | 'connecting' | 'qr_ready' | 'connected'

interface StatusResponse {
  status: ConnectionStatus
  connected: boolean
  info?: { pushname?: string; jid?: string }
  reconnection?: {
    pending: boolean
    attempts: number
    maxAttempts: number
    whatsappLoggedOut: boolean
  }
  session?: {
    key: string
    exists: boolean
    size?: number
    source?: 'redis' | 'local'
  }
}

interface QRResponse {
  qr: string | null
  status: ConnectionStatus
  qrDataUrl?: string
}

interface HealthResponse {
  status: 'ok'
  timestamp: string
  uptime: number
}

// Messaging types
interface SendMessageRequest { phone: string; message: string }
interface SendMessageResponse { success: boolean; phone: string; timestamp: string }

// Error types
interface ErrorResponse { error: string; details?: string }
interface ApiError { message: string; statusCode?: number; details?: string }
interface ApiResponse<T> { success: boolean; data: T; count?: number }

// Debug types
interface DebugResponse {
  environment?: Record<string, unknown>
  whatsappState?: Record<string, unknown>
  sessionInfo?: Record<string, unknown>
  recentLogs?: Array<{ timestamp: string; level: string; message: string }>
}
```

### Existing Accounting Types (Keep)

```typescript
type TransactionType = 'CREDIT' | 'DEBIT' | 'PAYMENT_IN' | 'PAYMENT_OUT'

interface Transaction {
  id: string
  refNumber: number
  customerId: string
  type: TransactionType
  amount: number
  note?: string | null
  balanceAfter: number
  createdAt: string
  deletedAt?: string | null
}

interface Customer {
  id: string
  phone: string
  name?: string | null
  createdAt: string
}

type BalanceDirection = 'CREDIT' | 'DEBIT' | 'EVEN'

interface CustomerBalance {
  credit: number
  debit: number
  net: number
  netDirection: BalanceDirection
}
```

### New Types (Add)

```typescript
// src/types/transaction.ts
interface CreateTransactionRequest {
  customerId: string
  type: TransactionType
  amount: number
  note?: string
}

interface UpdateTransactionRequest {
  type?: TransactionType
  amount?: number
  note?: string
}

// src/types/api.ts
interface PaginatedResponse<T> {
  success: boolean
  data: T
  count: number
  page: number
  limit: number
  totalPages: number
}

// src/types/analytics.ts
interface MonthlySummary {
  month: string          // ISO month string "2026-01"
  totalDebit: number
  totalCredit: number
  totalPaymentIn: number
  totalPaymentOut: number
  transactionCount: number
}

interface AnalyticsSummary {
  monthlySummaries: MonthlySummary[]
  topDebtors: Array<{
    customerId: string
    customerName?: string
    customerPhone: string
    totalDebt: number
  }>
}

// src/types/customer.ts (re-export + extend)
interface CustomerWithBalance extends Customer {
  balance: CustomerBalance
}
```

### Type File Consolidation Plan

Move all types from `src/api/types.ts` into a structured `src/types/` directory:

| File | Contents |
|------|----------|
| `src/types/connection.ts` | `ConnectionStatus`, `StatusResponse`, `QRResponse`, `HealthResponse` |
| `src/types/customer.ts` | `Customer`, `CustomerBalance`, `BalanceDirection`, `CustomerWithBalance` |
| `src/types/transaction.ts` | `Transaction`, `TransactionType`, `CreateTransactionRequest`, `UpdateTransactionRequest` |
| `src/types/api.ts` | `ApiResponse`, `PaginatedResponse`, `ApiError`, `ErrorResponse`, `SendMessageRequest`, `SendMessageResponse`, `DebugResponse` |
| `src/types/analytics.ts` | `MonthlySummary`, `AnalyticsSummary` |
| `src/types/index.ts` | Re-exports all types |

---

## 13. API Contracts

### Existing Endpoints (No Backend Changes)

| Method | Endpoint | Auth | Request | Response | Used By |
|--------|----------|------|---------|----------|---------|
| GET | `/health` | No | -- | `HealthResponse` | Settings (health check) |
| GET | `/status` | Yes | -- | `StatusResponse` | Connection guard, Settings |
| GET | `/qr` | Yes | -- | `QRResponse` | Settings (QR display) |
| POST | `/init` | Yes | -- | `{ message }` | Settings (connect) |
| POST | `/logout` | Yes | -- | `{ message }` | Settings (disconnect) |
| POST | `/clear-session` | Yes | -- | `{ message }` | Settings (troubleshoot) |
| POST | `/send` | Yes | `SendMessageRequest` | `SendMessageResponse` | Customer Detail (message) |
| GET | `/debug` | Yes | -- | `DebugResponse` | Settings (debug card) |
| GET | `/api/customers` | Yes | -- | `ApiResponse<CustomerWithBalance[]>` | Customers, Dashboard |
| GET | `/api/customers/:id` | Yes | -- | `ApiResponse<Customer>` | Customer Detail |
| GET | `/api/customers/:id/balance` | Yes | -- | `ApiResponse<CustomerBalance>` | Customer Detail |
| GET | `/api/customers/:id/transactions` | Yes | -- | `ApiResponse<Transaction[]>` | Customer Detail |
| GET | `/api/transactions` | Yes | `?phone&limit` | `ApiResponse<Transaction[]>` | Transactions feed, Dashboard |

### New Endpoints (Backend Implementation Needed)

| Method | Endpoint | Auth | Request | Response | Used By |
|--------|----------|------|---------|----------|---------|
| POST | `/api/transactions` | Yes | `CreateTransactionRequest` | `ApiResponse<Transaction>` | Transaction Form (add) |
| PUT | `/api/transactions/:id` | Yes | `UpdateTransactionRequest` | `ApiResponse<Transaction>` | Transaction Form (edit) |
| DELETE | `/api/transactions/:id` | Yes | -- | `ApiResponse<{ deleted: true }>` | Transaction delete action |
| GET | `/api/analytics/summary` | Yes | `?months=6` | `ApiResponse<AnalyticsSummary>` | Dashboard charts (optional) |

### API Response Wrapper

All accounting endpoints use the standard wrapper:
```json
{
  "success": true,
  "data": { ... },
  "count": 42
}
```

The frontend API client (`WhatsappApiService`) unwraps this -- methods return `data.data`.

### Pagination (Future Enhancement)

If customer/transaction lists grow large, backend should support:
```
GET /api/customers?page=1&limit=20
GET /api/transactions?page=1&limit=20&type=DEBIT&from=2026-01-01&to=2026-02-13
```

Response should include pagination metadata:
```json
{
  "success": true,
  "data": [...],
  "count": 150,
  "page": 1,
  "limit": 20,
  "totalPages": 8
}
```

For MVP, all data is loaded at once and filtered/paginated client-side using IonInfiniteScroll.

---

## 14. Backend API Requirements

The following backend work is required to support the redesign:

### Required for MVP

1. **POST `/api/transactions`** -- Create a new transaction
   - Request body: `{ customerId: string, type: TransactionType, amount: number, note?: string }`
   - Must validate: customer exists, amount > 0, type is valid
   - Must compute and return new `balanceAfter`
   - Must assign sequential `refNumber`
   - Response: created transaction object

2. **PUT `/api/transactions/:id`** -- Update an existing transaction
   - Request body: `{ type?: TransactionType, amount?: number, note?: string }`
   - Must recalculate `balanceAfter` for this and all subsequent transactions
   - Must validate transaction exists and is not deleted
   - Response: updated transaction object

3. **DELETE `/api/transactions/:id`** -- Soft-delete a transaction
   - Sets `deletedAt` timestamp
   - Must recalculate `balanceAfter` for subsequent transactions
   - Response: `{ deleted: true }`

### Optional (Can Compute Client-Side)

4. **GET `/api/analytics/summary`** -- Aggregated analytics data
   - Query params: `?months=6` (number of months to include)
   - Returns monthly totals (debt, credit, payment in/out) and top debtors
   - This can be computed client-side from existing transaction data for MVP
   - Backend endpoint is recommended for performance with large datasets

### No Changes Needed

- All existing endpoints remain unchanged
- Authentication (`X-API-Key` header) applies to all new endpoints
- Error responses use existing `{ error: string, details?: string }` format

---

## 15. Error States & Edge Cases

### Global Error Handling

| Scenario | Behavior |
|----------|----------|
| Network offline | Show IonToast: "لا يوجد اتصال بالإنترنت" with retry option |
| API 401 (unauthorized) | Show IonToast: "مفتاح API غير صالح" and redirect to Settings |
| API 500 (server error) | Show IonToast: "خطأ في الخادم، يرجى المحاولة لاحقاً" |
| API timeout | Show IonToast: "انتهت مهلة الاتصال" with retry |
| WhatsApp disconnected mid-session | Connection guard redirects to Settings, shows reconnection state |

### Per-View Error States

**Dashboard**:
- Customer data fails to load: Show error card with retry button inside summary section
- Health check fails: Show red status indicator, "غير متصل" label
- Chart data empty: Show "لا توجد بيانات كافية للرسم البياني" message

**Customers**:
- Customer list fails to load: Full-page error state with retry button
- Customer list empty (first use): EmptyState with guidance about WhatsApp commands
- Search returns no results: EmptyState with "لا توجد نتائج" and suggestion to clear search

**Customer Detail**:
- Customer not found (deleted/invalid ID): Show error and navigate back
- Transaction history fails to load: Error message with retry, customer info still visible
- Transaction history empty: EmptyState with "لا توجد معاملات لهذا العميل"

**Transactions**:
- All transactions fail to load: Full-page error state with retry
- No transactions exist: EmptyState with guidance
- Filter returns no results: EmptyState with "لا توجد معاملات مطابقة" and clear filter button

**Settings**:
- QR code fails to load: Error message with retry button
- Logout fails: Error toast, keep current state
- Clear session fails: Error toast with specific error message
- Debug data fails: Show "لا توجد بيانات تصحيح متاحة"

### Edge Cases

| Edge Case | Handling |
|-----------|----------|
| Customer has no name (only phone) | Display formatted phone as primary identifier |
| Transaction amount is 0 | Validate and reject in form (amount must be > 0) |
| Arabic-Indic numeral input in amount field | Convert via `convertArabicNumerals()` before processing |
| Very long customer name | Truncate with ellipsis at 30 characters |
| Very long transaction note | Truncate with ellipsis at 50 characters in list, show full in detail |
| Customer phone without country code | Display as-is; format only if starts with "20" |
| Deleted transaction in list | Show with reduced opacity (0.5) and "محذوف" badge |
| Concurrent edits (same customer by multiple devices) | Last write wins; refresh shows latest state |
| Balance overflow (very large amounts) | `Intl.NumberFormat` handles formatting; no practical limit |
| Session expires during use | Polling detects disconnect, guard redirects to Settings |
| QR code expires | Polling fetches new QR automatically every 3 seconds |

---

## 16. Non-Functional Requirements

### Performance

| Metric | Target |
|--------|--------|
| Initial page load (LCP) | < 2 seconds on 4G |
| Time to interactive (TTI) | < 3 seconds on 4G |
| Customer list render (100 items) | < 500ms |
| Search debounce + filter | < 100ms after debounce |
| Chart render | < 1 second |
| Bundle size (gzipped) | < 300KB (excluding Ionic framework) |

### Accessibility (a11y)

- All interactive elements have `aria-label` attributes in Arabic
- Color is never the sole indicator of meaning (always paired with text/icon)
- Minimum touch target size: 44x44px
- `aria-live="polite"` on dynamic content areas (status changes, search results)
- `aria-live="assertive"` on error toasts
- Keyboard navigation support (tab order follows visual flow)
- `prefers-reduced-motion` media query respected (disable animations)
- Screen reader tested with TalkBack (Android)

### RTL (Right-to-Left)

- `dir="rtl"` on `<html>` element
- All layouts flow right-to-left
- Ionic Vue handles RTL automatically for most components
- Phone numbers displayed with `direction: ltr` and `text-align: right`
- Monospace/code text displayed LTR (reference numbers, JSON debug)
- Icon slots use RTL-aware positioning (Ionic handles `slot="start"` and `slot="end"` correctly in RTL)
- Chevron icons point left (forward) in RTL (Ionic auto-mirrors)
- Charts render RTL (ApexCharts `chart.rtl: true`)

### Localization

- All user-facing text in Arabic (Egyptian dialect where relevant)
- Currency: Egyptian Pounds (`جنيه`) via `Intl.NumberFormat('ar-EG')`
- Dates: Arabic locale via `Intl.DateTimeFormat('ar-EG')`
- Relative time: Arabic phrases (الآن, منذ 5 دقائق, etc.)
- No English text visible to end users (except debug/technical data)

### PWA

- Existing PWA configuration maintained (vite-plugin-pwa)
- Offline: Show cached data with "offline" indicator
- App icon and splash screen match new design tokens
- Service worker caches API responses for offline viewing (read-only)

### Browser Support

- Chrome 90+ (Android primary)
- Safari 15+ (iOS support)
- Firefox 90+
- No IE/legacy browser support required

---

## 17. Migration & Backward Compatibility

### Code Removal

| Item | Action |
|------|--------|
| `src/composables/useWhatsApp.ts` | Delete -- replaced by stores + API client |
| `src/views/ConnectionView.vue` | Delete -- absorbed into SettingsView |
| `src/views/SendMessageView.vue` | Delete -- messaging moved to Customer Detail action |
| `src/components/AppTabs.vue` (current) | Rewrite with new 4-tab structure |
| Duplicate types in composable | Delete -- types consolidated in `src/types/` |

### Route Migration

| Old Route | New Route | Redirect |
|-----------|-----------|----------|
| `/connection` | `/settings` | 301 redirect for bookmarks |
| `/messages` | -- (removed) | Redirect to `/customers` |
| `/accounting` | `/customers` | 301 redirect for bookmarks |
| `/dashboard` | `/dashboard` | No change (path preserved) |

### Store Changes

| Store | Changes |
|-------|---------|
| `connection` | No logic changes; used by Settings instead of ConnectionView |
| `accounting` | Add search/filter computed properties, transaction CRUD actions |
| `messages` | Simplify -- only used by Customer Detail message action now |
| `transactions` (NEW) | New store for cross-customer transaction feed |

### API Client Changes

| Change | Details |
|--------|---------|
| Add `createTransaction()` | POST `/api/transactions` |
| Add `updateTransaction()` | PUT `/api/transactions/:id` |
| Add `deleteTransaction()` | DELETE `/api/transactions/:id` |
| Add `getAnalyticsSummary()` | GET `/api/analytics/summary` (optional) |
| Fix singleton pattern | Ensure `instance` is assigned: `instance = new WhatsappApiService()` |

---

## 18. Appendix: WhatsApp Command Reference

These commands are processed by the backend when sent in WhatsApp conversations. The app displays them as a help reference in Settings.

| Command | Arabic | Description | Example |
|---------|--------|-------------|---------|
| Record debt on customer | عليك [المبلغ] [ملاحظة] | Record amount the customer owes | `عليك 500 شاشة` |
| Record credit to customer | ليك [المبلغ] [ملاحظة] | Record amount the shop owes customer | `ليك 200 اكسسوارات` |
| Record payment received | تم دفع [المبلغ] [ملاحظة] | Customer paid an amount | `تم دفع 300` |
| Record payment received (alt) | تم استلام [المبلغ] [ملاحظة] | Customer paid an amount | `تم استلام 500 ثمن الشاشة` |
| Record payment sent | تم تحويل [المبلغ] [ملاحظة] | Shop transferred amount to customer | `تم تحويل 100` |
| View balance | كشف حساب | Show current balance summary | `كشف حساب` |
| View history | تاريخ | Show recent transaction history | `تاريخ` |
| Edit transaction | تعديل [الرقم] [المبلغ] [ملاحظة] | Modify a previous transaction by ref number | `تعديل 5 600 تعديل المبلغ` |

---

*End of PRD*
