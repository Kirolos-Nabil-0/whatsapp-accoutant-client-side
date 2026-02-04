# WhatsApp Accounting Command Parsing Specification

## Overview

This document specifies how Arabic accounting commands should be parsed from WhatsApp messages. Proper parsing is critical for accurate transaction recording.

## Command Format

All commands follow this general format:
```
[COMMAND] [AMOUNT] [NOTE]
```

Where:
- **COMMAND**: Arabic command keyword(s)
- **AMOUNT**: Numeric value (Arabic or Western numerals)
- **NOTE**: Optional description text

## Supported Commands

### 1. Customer Debt (DEBIT)
```
عليك [amount] [note]
```
- Creates a DEBIT transaction
- Indicates customer owes the shop
- Example: `عليك 1200 شاشة سامسونج`

### 2. Shop Debt (CREDIT)
```
ليك [amount] [note]
```
- Creates a CREDIT transaction
- Indicates shop owes the customer
- Example: `ليك 500 باقي الفاتورة`

### 3. Payment Received - Method 1 (PAYMENT_IN)
```
تم دفع [amount] [note]
```
- Creates a PAYMENT_IN transaction
- Customer paid the shop
- Example: `تم دفع 300 دفعة أولى`

### 4. Payment Received - Method 2 (PAYMENT_IN)
```
تم استلام [amount] [note]
```
- Creates a PAYMENT_IN transaction
- Alternative phrasing for payment received
- Example: `تم استلام 500 ثمن الشاشة`

### 5. Payment Sent (PAYMENT_OUT)
```
تم تحويل [amount] [note]
```
- Creates a PAYMENT_OUT transaction
- Shop paid the customer
- Example: `تم تحويل 200 مرتجع`

### 6. Balance Inquiry
```
كشف حساب
```
- Returns current customer balance
- No amount or note required
- Example: `كشف حساب`

### 7. Transaction History Summary
```
تاريخ
```
- Returns summary of recent transactions (last 5-10 transactions)
- Shows transaction type, amount, date, and balance
- No amount or note required
- Example: `تاريخ`

### 8. Edit Transaction
```
تعديل [refNumber] [amount] [note]
```
- Soft-deletes old transaction and creates new one
- Maintains audit trail
- Example: `تعديل 5 1500 تصحيح المبلغ`

## Parsing Rules

### 1. Whitespace Normalization

**Before parsing:**
1. Trim leading and trailing whitespace
2. Normalize multiple consecutive spaces to single space
3. Normalize tabs and newlines to spaces

```javascript
// Example normalization
input = input.trim().replace(/\s+/g, ' ')
```

### 2. Command Detection

Commands should be detected using **starts-with** logic (case-sensitive):

```javascript
const command = input.trim()

if (command.startsWith('عليك ')) {
  return parseDebit(command)
} else if (command.startsWith('ليك ')) {
  return parseCredit(command)
} else if (command.startsWith('تم دفع ')) {
  return parsePaymentIn(command)
} else if (command.startsWith('تم استلام ')) {
  return parsePaymentIn(command)
} else if (command.startsWith('تم تحويل ')) {
  return parsePaymentOut(command)
} else if (command === 'كشف حساب') {
  return showBalance()
} else if (command === 'تاريخ') {
  return showHistory()
} else if (command.startsWith('تعديل ')) {
  return parseEdit(command)
}
```

### 3. Amount Extraction

**Steps:**
1. Remove command prefix
2. Extract first numeric token
3. Support both Arabic-Indic (٠-٩) and Western (0-9) numerals
4. Handle decimal points (. or ٫)

**Arabic-Indic to Western conversion:**
```javascript
const arabicNumerals = ['٠','١','٢','٣','٤','٥','٦','٧','٨','٩']
const westernNumerals = ['0','1','2','3','4','5','6','7','8','9']

function convertArabicNumerals(str) {
  let result = str
  arabicNumerals.forEach((arabic, index) => {
    result = result.replace(new RegExp(arabic, 'g'), westernNumerals[index])
  })
  return result
}
```

**Amount regex:**
```regex
/[\d٠-٩]+([.,٫][\d٠-٩]+)?/
```

### 4. Note Extraction

After extracting amount, remaining text is the note:
1. Trim whitespace
2. Limit to reasonable length (e.g., 500 characters)
3. Note is optional for most commands

## Parsing Examples

### Example 1: Basic Debt
```
Input: "عليك 1200 شاشة سامسونج"

Parse:
- Command: "عليك"
- Amount: 1200
- Note: "شاشة سامسونج"
- Type: DEBIT
```

### Example 2: Arabic Numerals
```
Input: "تم دفع ٥٠٠ دفعة أولى"

Parse:
- Command: "تم دفع"
- Amount (converted): 500
- Note: "دفعة أولى"
- Type: PAYMENT_IN
```

### Example 3: Multiple Spaces
```
Input: "ليك   300    باقي الفاتورة"
After normalization: "ليك 300 باقي الفاتورة"

Parse:
- Command: "ليك"
- Amount: 300
- Note: "باقي الفاتورة"
- Type: CREDIT
```

### Example 4: New Command
```
Input: "تم استلام 500 ثمن الشاشة"

Parse:
- Command: "تم استلام"
- Amount: 500
- Note: "ثمن الشاشة"
- Type: PAYMENT_IN
```

### Example 5: Decimal Amount
```
Input: "عليك 1250.50 سعر نهائي"

Parse:
- Command: "عليك"
- Amount: 1250.50
- Note: "سعر نهائي"
- Type: DEBIT
```

### Example 6: Balance Check
```
Input: "كشف حساب"

Parse:
- Command: "كشف حساب"
- No amount or note
- Action: Return balance summary
```

### Example 7: Transaction History
```
Input: "تاريخ"

Parse:
- Command: "تاريخ"
- No amount or note
- Action: Return last 5-10 transactions with summary
```

### Example 8: Edit Transaction
```
Input: "تعديل 5 1500 تصحيح المبلغ"

Parse:
- Command: "تعديل"
- Reference: 5
- Amount: 1500
- Note: "تصحيح المبلغ"
- Action: Soft-delete #5, create new transaction
```

## Error Handling

### Invalid Commands
```
Input: "hello 500"
Response: "أمر غير معروف. استخدم أحد الأوامر المتاحة."
```

### Missing Amount
```
Input: "عليك شاشة"
Response: "يرجى تحديد المبلغ. مثال: عليك 1200 شاشة"
```

### Invalid Amount
```
Input: "عليك abc شاشة"
Response: "المبلغ غير صحيح. يرجى إدخال رقم صحيح."
```

### Zero or Negative Amount
```
Input: "عليك 0 شاشة"
Response: "المبلغ يجب أن يكون أكبر من صفر."
```

## Response Format

### Transaction Registration Response
After successful parsing and processing:

```
✅ تم تسجيل العملية

النوع: عليك
المبلغ: 1,200.00 جنيه
الملاحظة: شاشة سامسونج

الرصيد الحالي: عليه 1,200.00 جنيه
رقم العملية: #5
```

### Balance Inquiry Response
When user sends "كشف حساب":

```
📊 كشف الحساب

إجمالي الديون: 3,500.00 جنيه
إجمالي المدفوعات: 2,000.00 جنيه

الرصيد الحالي: عليه 1,500.00 جنيه
```

### Transaction History Response
When user sends "تاريخ":

```
📜 سجل المعاملات

#5 - منذ يومين
عليك 1,200.00 جنيه
شاشة سامسونج
الرصيد: 1,500.00 جنيه

#4 - منذ 3 أيام
تم دفع 500.00 جنيه
دفعة أولى
الرصيد: 300.00 جنيه

#3 - منذ أسبوع
عليك 800.00 جنيه
بطارية وشاحن
الرصيد: 800.00 جنيه

---
الرصيد الحالي: عليه 1,500.00 جنيه
إجمالي المعاملات: 5
```

**Notes for History Response:**
- Show last 5-10 transactions (configurable)
- Sort by date (newest first)
- Include transaction reference number
- Show relative time (منذ يومين، منذ أسبوع)
- Include transaction type, amount, note
- Show balance after each transaction
- End with current balance and total transaction count
- Skip deleted transactions or mark them clearly

## Testing Checklist

- [ ] Parse commands with single spaces
- [ ] Parse commands with multiple spaces
- [ ] Parse commands with leading/trailing spaces
- [ ] Parse Arabic-Indic numerals (٠-٩)
- [ ] Parse Western numerals (0-9)
- [ ] Parse decimal amounts
- [ ] Handle missing notes (optional)
- [ ] Reject missing amounts
- [ ] Reject invalid amounts
- [ ] Reject zero amounts
- [ ] Reject negative amounts
- [ ] Case-sensitive command matching
- [ ] Parse new "تم استلام" command
- [ ] Handle balance inquiry without parameters
- [ ] Handle edit command with ref number

## Implementation Notes

1. **Character Encoding**: Ensure UTF-8 encoding for Arabic text
2. **Database Storage**: Store notes with original Arabic text
3. **Audit Trail**: Log original message before parsing
4. **Transaction Atomicity**: Ensure database transaction for consistency
5. **Customer Creation**: Auto-create customer record if not exists
6. **Balance Calculation**: Update balance after each transaction
7. **Reference Numbers**: Auto-increment per customer
8. **Soft Deletes**: Mark deletedAt timestamp, never hard delete

## Backend Implementation Priority

1. ✅ Basic parsing (command detection, amount extraction)
2. ✅ Whitespace normalization
3. ✅ Arabic numeral conversion
4. ✅ Error handling and validation
5. ✅ Add "تم استلام" command support
6. ⚠️ Ensure proper spacing tolerance in parser
7. ⚠️ Test with real WhatsApp messages
