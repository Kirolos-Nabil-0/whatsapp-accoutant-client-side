# Backend Command Parser Fix Guide

## Current Issues from Logs

### Issue 1: "تاريخ" Command Not Recognized
```
[INFO] 📤 Outgoing message detected {"textPreview":"تاريخ"}
[DEBUG] ❌ Not an accounting command {"text":"تاريخ"}
```

**Fix:** Add "تاريخ" to the command detection logic.

### Issue 2: Newline Characters Breaking Parser
```
[INFO] 📤 Outgoing message detected {"textPreview":"تم استلام\n500"}
[DEBUG] ❌ Not an accounting command {"text":"تم استلام\n500"}
```

**Problem:** The text contains `\n` (newline) which breaks command parsing.

**Fix:** Normalize newlines to spaces before parsing.

---

## Required Backend Fixes

### 1. Add Whitespace Normalization (CRITICAL)

**Before any parsing, normalize the input:**

```javascript
function normalizeInput(text) {
  return text
    .trim()                          // Remove leading/trailing spaces
    .replace(/[\r\n\t]+/g, ' ')      // Convert newlines/tabs to spaces
    .replace(/\s+/g, ' ')            // Normalize multiple spaces to single
    .trim()                          // Trim again after normalization
}
```

**Usage:**
```javascript
const rawText = message.text  // "تم استلام\n500"
const normalized = normalizeInput(rawText)  // "تم استلام 500"
// Now parse the normalized text
```

### 2. Add "تاريخ" Command Support

**In command detection logic, add:**

```javascript
const text = normalizeInput(message.text)

if (text === 'تاريخ') {
  return handleHistoryCommand(sender)
}
```

**Implementation:**

```javascript
async function handleHistoryCommand(customerId) {
  // Get last 5-10 transactions
  const transactions = await getCustomerTransactions(customerId, { limit: 10 })

  if (transactions.length === 0) {
    return {
      text: '📜 سجل المعاملات\n\nلا توجد معاملات مسجلة حتى الآن.'
    }
  }

  // Build response
  let response = '📜 سجل المعاملات\n\n'

  for (const txn of transactions) {
    const relativeTime = formatRelativeTime(txn.createdAt)
    const type = formatTransactionType(txn.type)
    const amount = formatCurrency(txn.amount)
    const balance = formatCurrency(txn.balanceAfter)

    response += `#${txn.refNumber} - ${relativeTime}\n`
    response += `${type} ${amount}\n`

    if (txn.note) {
      response += `${txn.note}\n`
    }

    response += `الرصيد: ${balance}\n\n`
  }

  // Add summary
  const currentBalance = await getCustomerBalance(customerId)
  const totalCount = await getTransactionCount(customerId)

  response += '---\n'
  response += formatBalanceText(currentBalance.net, currentBalance.netDirection) + '\n'
  response += `إجمالي المعاملات: ${totalCount}`

  return { text: response }
}
```

### 3. Update Command Detection Order

**Correct order (with normalization):**

```javascript
async function parseAccountingCommand(message, sender) {
  // CRITICAL: Normalize first
  const text = normalizeInput(message.text)

  // Check commands in order
  if (text.startsWith('عليك ')) {
    return parseDebit(text, sender)
  }
  else if (text.startsWith('ليك ')) {
    return parseCredit(text, sender)
  }
  else if (text.startsWith('تم دفع ')) {
    return parsePaymentIn(text, sender)
  }
  else if (text.startsWith('تم استلام ')) {
    return parsePaymentIn(text, sender)  // Same handler as "تم دفع"
  }
  else if (text.startsWith('تم تحويل ')) {
    return parsePaymentOut(text, sender)
  }
  else if (text === 'كشف حساب') {
    return handleBalanceInquiry(sender)
  }
  else if (text === 'تاريخ') {
    return handleHistoryCommand(sender)
  }
  else if (text.startsWith('تعديل ')) {
    return parseEdit(text, sender)
  }

  // Not a recognized command
  return null
}
```

### 4. Test Cases

After implementing fixes, test with:

```javascript
// Test 1: Newline handling
assert(normalizeInput('تم استلام\n500') === 'تم استلام 500')
assert(normalizeInput('تم استلام\n\n500') === 'تم استلام 500')
assert(normalizeInput('تم استلام\r\n500') === 'تم استلام 500')

// Test 2: Multiple spaces
assert(normalizeInput('عليك   500   شاشة') === 'عليك 500 شاشة')

// Test 3: Tabs
assert(normalizeInput('عليك\t500\tشاشة') === 'عليك 500 شاشة')

// Test 4: History command
assert(normalizeInput('تاريخ') === 'تاريخ')
assert(normalizeInput('  تاريخ  ') === 'تاريخ')

// Test 5: Leading/trailing whitespace
assert(normalizeInput('  كشف حساب  ') === 'كشف حساب')
```

---

## Quick Implementation Checklist

- [ ] Add `normalizeInput()` function
- [ ] Call `normalizeInput()` at the START of command parsing
- [ ] Add "تاريخ" command detection (exact match)
- [ ] Add "تم استلام" command detection (starts with)
- [ ] Implement `handleHistoryCommand()` function
- [ ] Test with messages containing newlines
- [ ] Test with messages containing multiple spaces
- [ ] Test with messages containing tabs
- [ ] Test "تاريخ" command returns formatted history
- [ ] Test "تم استلام 500 note" creates PAYMENT_IN transaction

---

## Example Fix Location

If your code looks like this:

```javascript
// ❌ WRONG - No normalization
function handleMessage(message) {
  const text = message.text

  if (text.startsWith('عليك ')) {
    // Parse command
  }
}
```

Change to:

```javascript
// ✅ CORRECT - With normalization
function handleMessage(message) {
  const text = normalizeInput(message.text)  // Add this line!

  if (text.startsWith('عليك ')) {
    // Parse command
  }
}
```

---

## Priority

1. **HIGH**: Add `normalizeInput()` - Fixes newline issue
2. **HIGH**: Add "تاريخ" command - New feature
3. **MEDIUM**: Add "تم استلام" command - Alternative phrasing
4. **LOW**: Add comprehensive test cases

---

## Expected Results After Fix

### Before Fix:
```
[DEBUG] ❌ Not an accounting command {"text":"تم استلام\n500"}
[DEBUG] ❌ Not an accounting command {"text":"تاريخ"}
```

### After Fix:
```
[INFO] ✅ Parsed PAYMENT_IN command {"amount":500,"note":""}
[INFO] ✅ Transaction history requested {"count":5}
```
