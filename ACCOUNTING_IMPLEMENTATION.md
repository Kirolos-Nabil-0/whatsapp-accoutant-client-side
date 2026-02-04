# Accounting Screen Implementation

## Overview

The accounting screen has been fully implemented to display customer balances and transaction history. The screen integrates with the WhatsApp Worker backend API to fetch and display accounting data.

## Features Implemented

### 1. Customer List View
- Displays all customers grouped by balance status:
  - **Customers with debts** (عليهم مبالغ) - Red badge
  - **Customers with credits** (لهم مبالغ) - Green badge
  - **Balanced accounts** (حسابات متوازنة) - Gray badge
- Shows phone number and current balance for each customer
- Click any customer to view their transaction history
- Pull-to-refresh functionality
- Auto-refresh every 30 seconds
- Loading and empty states

### 2. Transaction Details View
- Shows complete transaction history for selected customer
- Displays transaction information:
  - Transaction type (CREDIT, DEBIT, PAYMENT_IN, PAYMENT_OUT)
  - Amount with proper formatting
  - Transaction note/description
  - Date and time (relative format)
  - Balance after transaction
  - Reference number
  - Deleted status (if applicable)
- Color-coded by transaction type
- Back button to return to customer list

### 3. Arabic Formatting Utilities
Created comprehensive formatting functions:
- `formatCurrency()` - Egyptian Pounds with Arabic numerals
- `formatDate()` - Arabic date formatting
- `formatDateTime()` - Arabic date and time
- `formatRelativeTime()` - Relative time (e.g., "منذ 5 دقائق")
- `formatPhone()` - Egyptian phone number formatting
- `formatTransactionType()` - Arabic transaction type labels
- `getTransactionColor()` - Color coding for transaction types
- `getBalanceColor()` - Color coding for balance directions
- `formatBalanceText()` - Arabic balance text generation

### 4. API Integration
Added accounting endpoints to `whatsapp-api.ts`:
- `GET /api/customers` - Fetch all customers with balances
- `GET /api/customers/:id` - Get specific customer
- `GET /api/customers/:id/balance` - Get customer balance
- `GET /api/customers/:id/transactions` - Get customer transactions
- `GET /api/transactions` - Get all transactions (with filters)

### 5. State Management
Created `accounting.ts` Pinia store with:
- Customer list state
- Selected customer tracking
- Transaction history state
- Loading and error states
- Actions for fetching and refreshing data
- Helper methods for formatting and display

## File Structure

```
src/
├── views/
│   └── AccountingView.vue          # Main accounting screen
├── components/
│   ├── CustomerList.vue            # Customer list component
│   ├── TransactionList.vue         # Transaction history component
│   └── index.ts                    # Export new components
├── stores/
│   └── accounting.ts               # Accounting state management
├── utils/
│   └── formatters.ts               # Arabic formatting utilities
└── api/
    └── whatsapp-api.ts             # Added accounting endpoints
```

## Backend Requirements

The frontend is now ready to consume the following backend endpoints:

### API Response Format

All accounting endpoints return responses wrapped in a standard format:

```typescript
{
  "success": boolean,
  "data": T,          // The actual data (array or object)
  "count": number     // Optional: number of items in array
}
```

Example empty response:
```json
{
  "success": true,
  "data": [],
  "count": 0
}
```

Example with data:
```json
{
  "success": true,
  "data": [
    {
      "id": "1",
      "phone": "201234567890",
      "balance": {
        "credit": 0,
        "debit": 1500,
        "net": 1500,
        "netDirection": "DEBIT"
      }
    }
  ],
  "count": 1
}
```

### Customer Endpoints
```
GET /api/customers
Response: ApiResponse<Array<Customer & { balance: CustomerBalance }>>

GET /api/customers/:customerId
Response: ApiResponse<Customer>

GET /api/customers/:customerId/balance
Response: ApiResponse<CustomerBalance>

GET /api/customers/:customerId/transactions
Response: ApiResponse<Transaction[]>
```

### Transaction Endpoints
```
GET /api/transactions?phone=...&limit=...
Response: ApiResponse<Transaction[]>
```

## How It Works

1. **Initial Load**
   - AccountingView mounts and fetches all customers
   - Customers are grouped by balance status
   - Auto-refresh starts (30 second interval)

2. **View Customer Details**
   - User clicks on a customer
   - Store fetches transaction history
   - View switches to transaction list
   - Customer info shown in header

3. **Navigation**
   - Back button returns to customer list
   - Refresh button updates current view
   - Pull-to-refresh on both views

4. **Error Handling**
   - API errors displayed in red alert card
   - Dismissible error messages
   - Loading states during data fetch

## UI/UX Features

- **RTL Support**: Proper Arabic text direction
- **Dark Mode**: Full support for light/dark themes
- **Responsive**: Works on all screen sizes
- **Ionic Components**: Native mobile feel
- **Color Coding**:
  - Red for debts (customer owes shop)
  - Green for credits (shop owes customer)
  - Gray for balanced accounts
  - Blue for payments received
  - Orange for payments sent

## Integration with WhatsApp Commands

The accounting screen is view-only. All accounting operations are performed through WhatsApp commands:

### Available Commands

- `عليك [amount] [note]` - Customer owes shop (DEBIT)
- `ليك [amount] [note]` - Shop owes customer (CREDIT)
- `تم دفع [amount] [note]` - Payment received from customer (PAYMENT_IN)
- `تم استلام [amount] [note]` - Received payment from customer (PAYMENT_IN)
- `تم تحويل [amount] [note]` - Payment sent to customer (PAYMENT_OUT)
- `كشف حساب` - Show current balance
- `تاريخ` - Show transaction history summary (last 5-10 transactions)
- `تعديل [ref] [amount] [note]` - Edit previous transaction

### Command Parsing Guidelines

**Important:** Proper spacing is critical for command parsing:

✅ **Correct:**
```
تم استلام 500 ثمن الشاشة
عليك 1200 شاشة سامسونج
ليك 300 باقي الفاتورة
```

❌ **Incorrect:**
```
تم استلام500 ثمن الشاشة      (no space after command)
عليك  1200  شاشة              (multiple spaces)
ليك1200شاشة                   (no spaces at all)
```

**Parsing Rules:**
1. Command and amount must be separated by at least one space
2. Amount and note must be separated by at least one space
3. Multiple consecutive spaces should be normalized to single space
4. Leading and trailing spaces should be trimmed
5. Both Arabic and Western numerals should be supported

The help card at the bottom of the customer list reminds users of available commands.

## Next Steps

To complete the integration:

1. **Backend Implementation**: Implement the accounting API endpoints on the backend
2. **Testing**: Test with real data once backend is ready
3. **Environment Configuration**: Add API URL to `.env` file
4. **Authentication**: Ensure X-API-Key header is configured

## Testing

Once the backend is ready, test the following scenarios:

1. Empty state (no customers)
2. Loading states
3. Customer list with different balance types
4. Transaction history view
5. Pull-to-refresh
6. Auto-refresh
7. Error handling (network errors, API errors)
8. Dark mode appearance
9. Back navigation
10. Phone number formatting
11. Arabic date/time formatting
12. Currency formatting
