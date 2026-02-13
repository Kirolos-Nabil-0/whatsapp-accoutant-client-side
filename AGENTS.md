# AGENTS.md

This file provides guidance to WARP (warp.dev) when working with code in this repository.

## Project Overview

WhatsApp Accountant Client - An Arabic RTL dashboard for Egyptian mobile phone shops to track customer debts and payments via WhatsApp. The frontend displays connection status, QR codes, and accounting data while the actual accounting operations happen through Arabic WhatsApp commands processed by a separate backend.

## Development Commands

```bash
# Start dev server (Vite)
pnpm dev

# Build for production (runs vue-tsc first)
pnpm build

# Preview production build
pnpm preview
```

## Architecture

### Tech Stack
- **Vue 3** with `<script setup>` SFCs and Composition API
- **TypeScript** (strict mode via vue-tsc)
- **Ionic Vue** for mobile-first UI components
- **Pinia** for state management
- **Vite** with PWA plugin for service worker support
- **Axios** for API communication

### Source Structure

```
src/
├── api/              # API client (singleton) and type definitions
├── components/       # Reusable Ionic components (QRCard, CustomerList, etc.)
├── composables/      # Vue composables
├── router/           # Ionic Vue Router with navigation guards
├── stores/           # Pinia stores (connection, accounting, messages)
├── utils/            # Formatting utilities for Arabic/Egyptian localization
└── views/            # Route-level views
```

### Key Patterns

**API Client (`src/api/whatsapp-api.ts`)**: Singleton Axios instance with:
- `X-API-Key` header authentication (from `VITE_API_KEY`)
- Separate unauthenticated client for `/health`
- Response interceptor transforms errors to `ApiError` type

**Router Navigation Guards**: Protected routes require `meta.requiresConnection: true` and auto-redirect to `/connection` if not connected.

**Pinia Stores**: Use Composition API style (`defineStore` with setup function returning state, getters, and actions).

## Arabic Localization

This is an RTL Arabic application for Egyptian users. Key considerations:

- **Currency**: Egyptian Pounds (EGP) formatted via `Intl.NumberFormat('ar-EG')`
- **Phone numbers**: Egyptian format with `20` country code
- **Arabic-Indic numerals**: Use `convertArabicNumerals()` from `src/utils/formatters.ts` to convert `٠-٩` to `0-9`
- **Relative time**: Arabic phrases like "منذ 5 دقائق"

## Backend Integration

**Base URL**: Set via `VITE_API_URL` env var (defaults to `http://localhost:3001`)

**Key Endpoints**:
- Connection: `/status`, `/qr`, `/init`, `/logout`
- Accounting: `/api/customers`, `/api/customers/:id/transactions`

**API Response Format**: All accounting endpoints wrap data in:
```typescript
{ success: boolean, data: T, count?: number }
```

## WhatsApp Command Reference

Accounting is done via WhatsApp messages (not this frontend). Commands documented in `COMMAND_PARSING_SPEC.md`:

| Command | Type | Example |
|---------|------|---------|
| `عليك [amount] [note]` | DEBIT | `عليك 1200 شاشة سامسونج` |
| `ليك [amount] [note]` | CREDIT | `ليك 500 باقي` |
| `تم دفع [amount]` | PAYMENT_IN | `تم دفع 300` |
| `تم استلام [amount]` | PAYMENT_IN | `تم استلام 500` |
| `تم تحويل [amount]` | PAYMENT_OUT | `تم تحويل 200` |
| `كشف حساب` | Balance inquiry | |
| `تاريخ` | Transaction history | |

## Environment Variables

Required in `.env`:
```
VITE_API_URL=http://localhost:3001
VITE_API_KEY=your-api-key
```
