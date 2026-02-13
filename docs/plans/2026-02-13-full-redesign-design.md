# WhatsApp Accountant - Full Redesign Design Document

**Date**: 2026-02-13
**Status**: Approved
**Approach**: Full rebuild with proper Ionic Vue patterns + modern banking app aesthetic

## Goals

1. Complete UI overhaul - modern banking app aesthetic (Revolut/CashApp inspired)
2. Proper Ionic Vue usage - leverage full component library
3. New features: search/filter, transaction management, analytics charts
4. Clean, extensible architecture - remove dead code, consolidate types
5. Mobile-first, Arabic RTL, responsive

## Stack

- **Keep**: Vue 3 (Composition API + `<script setup>`) / TypeScript strict / Pinia / Vite + PWA / Axios
- **Keep**: Ionic Vue - use fully: IonSearchbar, IonInfiniteScroll, IonSegment, IonFab, IonModal, IonActionSheet, IonSkeletonText, IonChip
- **Add**: ApexCharts (vue3-apexcharts) for analytics
- **Remove**: Legacy `useWhatsApp.ts` composable, duplicate types in composable
- **Refactor**: Consolidate types into `src/types/`, fix API singleton pattern

## Navigation (Bottom Tabs)

| Tab | Icon | Arabic Label | View |
|-----|------|-------------|------|
| Home | home-outline | الرئيسية | Dashboard: summary cards, charts, recent transactions |
| Customers | people-outline | العملاء | Customer list with search, filters, detail drill-down |
| Transactions | receipt-outline | المعاملات | Full transaction feed with filters + add new |
| Settings | settings-outline | الإعدادات | Connection, account, app settings |

Changes:
- "Messages" removed as standalone tab (send message is now an action inside customer detail)
- "Connection" absorbed into Settings tab
- New Transactions tab for cross-customer feed
- Dashboard becomes Home with analytics

## Views

### Dashboard (Home) - `/dashboard`
- **Header**: App title + connection status badge (green/red dot)
- **Summary Cards Row** (horizontal scroll on mobile):
  - Total customers count
  - Total debt amount (red)
  - Total credit amount (green)
  - Net balance
- **Chart Section**: Monthly debt vs payment trend (ApexCharts area chart, Arabic locale)
- **Recent Transactions**: Last 5-10 transactions with customer name, amount, type
- **FAB**: Quick "add transaction" floating action button

### Customers - `/customers`
- **IonSearchbar**: Search by name or phone number (debounced, client-side)
- **IonSegment**: Filter tabs - الكل | عليهم | لهم | متساوي
- **Customer Cards**: Avatar initial circle, name, formatted balance, last transaction date, balance direction indicator
- **IonInfiniteScroll**: For large lists
- **Tap Customer** → Customer Detail (IonModal or push route):
  - Customer info header (name, phone, total balance)
  - Transaction history list (sorted newest first)
  - Actions: Send WhatsApp message, Add transaction, Call
  - Balance chart over time (small sparkline)

### Transactions - `/transactions`
- **Filter Bar**: IonChip filters for type (debt/credit/payment), date range picker
- **Transaction Feed**: All transactions across all customers
- **Each Card**: Customer name, amount (color-coded), type badge (IonBadge), date, reference number
- **FAB**: Add new transaction
- **IonActionSheet** on long-press/tap: Edit, Delete, View customer
- **IonInfiniteScroll**: For pagination

### Settings - `/settings`
- **Connection Card**:
  - Connected: green status, account name, phone, session info
  - Disconnected: QR code display, connect button
  - Reconnecting: spinner with attempt counter
- **Account Section**: IonList with account details
- **Actions**: Logout button, Clear session (troubleshooting)
- **App Info**: Version, debug info (IonAccordion collapsible)

## New Features

### Transaction Management
- **Add**: IonModal form - customer selector (IonSelect with search), amount input, type selector (IonSegment: debt/credit/payment), notes textarea
- **Edit**: Same modal, pre-filled with existing data
- **Delete**: IonAlert confirmation dialog
- **API**: Uses existing POST/PUT/DELETE endpoints

### Search & Filter
- IonSearchbar with 300ms debounce
- Client-side filtering on loaded data
- IonSegment for category toggles
- IonChip for showing active filters with dismiss

### Analytics
- vue3-apexcharts with Arabic locale configuration
- Monthly debt vs payment area chart
- Top debtors bar chart
- RTL-compatible chart rendering
- Responsive sizing

## Backend API Needs

The following may need backend implementation:

1. **Transaction CRUD**: If POST/PUT/DELETE `/api/transactions` are not yet implemented, backend needs to add them
2. **Aggregation endpoint**: `GET /api/analytics/summary` returning monthly totals for charts (optional - can compute client-side from existing data)
3. **Pagination**: If customer/transaction lists are large, backend pagination support (`?page=1&limit=20`) would be beneficial

## File Structure (Target)

```
src/
├── api/
│   └── whatsapp-api.ts         # Cleaned up singleton
├── types/
│   ├── api.ts                  # API response types
│   ├── customer.ts             # Customer & balance types
│   ├── transaction.ts          # Transaction types
│   └── connection.ts           # Connection & status types
├── stores/
│   ├── connection.ts           # Cleaned up
│   ├── accounting.ts           # Enhanced with search/filter
│   ├── transactions.ts         # New - cross-customer transactions
│   └── messages.ts             # Simplified
├── views/
│   ├── DashboardView.vue       # New home with analytics
│   ├── CustomersView.vue       # New customer list + search
│   ├── CustomerDetailView.vue  # New detail view (or modal)
│   ├── TransactionsView.vue    # New transaction feed
│   └── SettingsView.vue        # New (absorbs ConnectionView)
├── components/
│   ├── dashboard/
│   │   ├── SummaryCards.vue
│   │   ├── TrendChart.vue
│   │   └── RecentTransactions.vue
│   ├── customers/
│   │   ├── CustomerCard.vue
│   │   ├── CustomerSearch.vue
│   │   └── CustomerDetail.vue
│   ├── transactions/
│   │   ├── TransactionCard.vue
│   │   ├── TransactionForm.vue
│   │   └── TransactionFilters.vue
│   ├── settings/
│   │   ├── ConnectionCard.vue
│   │   ├── QRDisplay.vue
│   │   └── AccountInfo.vue
│   ├── shared/
│   │   ├── AppTabs.vue
│   │   ├── StatusBadge.vue
│   │   ├── EmptyState.vue
│   │   ├── LoadingState.vue
│   │   └── BalanceDisplay.vue
│   └── index.ts
├── composables/
│   ├── useSearch.ts            # Debounced search logic
│   └── useChartConfig.ts       # ApexCharts Arabic config
├── utils/
│   └── formatters.ts           # Enhanced formatters
├── router/
│   └── index.ts                # Updated routes
├── App.vue
├── main.ts
└── style.css                   # Updated design tokens
```

## Design Tokens

```css
/* Banking app color palette */
--wa-primary: #1B8A5A;           /* Deep WhatsApp green */
--wa-primary-light: #25D366;     /* WhatsApp green */
--wa-danger: #E53935;            /* Debt red */
--wa-success: #43A047;           /* Credit green */
--wa-warning: #FB8C00;           /* Warning orange */
--wa-neutral: #78909C;           /* Muted text */
--wa-surface: #FFFFFF;           /* Card background */
--wa-background: #F5F5F5;        /* Page background */

/* Dark mode */
--wa-surface-dark: #1E1E1E;
--wa-background-dark: #121212;

/* Elevation (banking app feel) */
--wa-shadow-sm: 0 1px 3px rgba(0,0,0,0.08);
--wa-shadow-md: 0 4px 12px rgba(0,0,0,0.1);
--wa-shadow-lg: 0 8px 24px rgba(0,0,0,0.12);
```

## Implementation Phases

### Phase 1: Foundation
- Set up new file structure
- Consolidate types
- Fix API singleton
- Remove dead code
- Update router with new routes
- Install ApexCharts

### Phase 2: Core Views
- Settings view (with connection management)
- Customers view (with search/filter)
- Customer detail view
- Updated AppTabs

### Phase 3: Dashboard & Analytics
- Dashboard with summary cards
- ApexCharts integration
- Recent transactions component

### Phase 4: Transactions
- Transaction feed view
- Transaction form (add/edit modal)
- Transaction actions (delete)
- Cross-customer filtering

### Phase 5: Polish
- Skeleton loading states
- Animations and transitions
- Dark mode refinement
- PWA updates
- Final responsive testing
